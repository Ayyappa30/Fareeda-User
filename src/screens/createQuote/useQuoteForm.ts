import { useCallback, useEffect, useState } from 'react';

import APIKit from '../../apiServices';
import { API_END_POINTS } from '../../apiServices/apiEndpoint';
import { showToast } from '../../components/toastMessage';
import type {
  ExploreService,
  QuotationAnswers,
  QuotationForm,
  QuotationRequestDetail,
} from './types';

export const sortByDisplayOrder = <T extends { displayOrder: number }>(
  items: T[],
) => [...items].sort((a, b) => a.displayOrder - b.displayOrder);

/**
 * Loads the service list on mount, auto-selects the first service, then loads
 * that service's quotation form. Re-runs the form call whenever the selected
 * service changes.
 */
/** Turns a saved request into the answers map the form renders from. */
export const toAnswers = (detail: QuotationRequestDetail): QuotationAnswers => {
  const answers: QuotationAnswers = {};

  (detail.answers ?? []).forEach(answer => {
    if (answer.fieldType === 'CHECKBOX') {
      answers[answer.fieldId] = answer.optionIds ?? [];
      return;
    }

    if (answer.fieldType === 'DROPDOWN' || answer.fieldType === 'RADIO') {
      answers[answer.fieldId] = answer.optionIds?.[0] ?? null;
      return;
    }

    answers[answer.fieldId] =
      answer.value === null || answer.value === undefined
        ? ''
        : String(answer.value);
  });

  // Stored files render as thumbnails alongside newly picked ones.
  (detail.files ?? []).forEach(file => {
    const current = Array.isArray(answers[file.fieldId])
      ? (answers[file.fieldId] as unknown[])
      : [];

    answers[file.fieldId] = [
      ...current,
      { id: file.id, uri: file.url, fileName: file.fileName },
    ];
  });

  return answers;
};

export const useQuoteForm = ({
  quoteId,
  preselectFirstService = true,
  initialServiceId,
}: {
  quoteId?: string;
  preselectFirstService?: boolean;
  initialServiceId?: number;
} = {}) => {
  const [services, setServices] = useState<ExploreService[]>([]);
  const [selectedServiceId, setSelectedServiceId] = useState<number | null>(
    null,
  );
  const [form, setForm] = useState<QuotationForm | null>(null);
  const [isFormAvailable, setIsFormAvailable] = useState(true);
  const [prefill, setPrefill] = useState<QuotationAnswers | null>(null);
  const [isLoadingDetail, setIsLoadingDetail] = useState(Boolean(quoteId));
  const [isLoadingServices, setIsLoadingServices] = useState(false);
  // Starts true: a form request always follows the service list, so this keeps
  // the loader up instead of flashing an empty gap between the two calls.
  const [isLoadingForm, setIsLoadingForm] = useState(true);

  const fetchServices = useCallback(async () => {
    setIsLoadingServices(true);

    try {
      const response: any = await APIKit().get(
        API_END_POINTS.quotationServices,
      );
      console.log(
        'QUOTATION_SERVICES_RESPONSE ===>',
        response?.status,
        JSON.stringify(response?.data),
      );

      // Only a service with a form can take a quote; the rest would open the
      // screen onto a dead end.
      const list: ExploreService[] = (
        Array.isArray(response?.data?.data) ? response.data.data : []
      ).filter((service: ExploreService) => service.hasQuotationForm !== false);

      setServices(list);

      // Editing selects the service from the saved request instead.
      if (quoteId) {
        return;
      }

      // Opened from a service or package banner: start on that service, but
      // only when the list actually offers it.
      const requested = list.find(
        service => service.serviceId === initialServiceId,
      );

      if (requested) {
        setSelectedServiceId(requested.serviceId);
        return;
      }

      // Opened from the generic "Get a Quote": leave the dropdown to be chosen.
      if (!preselectFirstService) {
        setIsLoadingForm(false);
        return;
      }

      if (list.length) {
        setSelectedServiceId(list[0].serviceId);
      } else {
        // Nothing will trigger a form request, so stop waiting on one.
        setIsLoadingForm(false);
      }
    } catch (error: any) {
      console.log(
        'QUOTATION_SERVICES_ERROR ===>',
        JSON.stringify(error?.response?.data ?? error?.message),
      );
      setIsLoadingForm(false);
      showToast('error', error?.message ?? 'Could not load services', '');
    } finally {
      setIsLoadingServices(false);
    }
  }, [quoteId, preselectFirstService, initialServiceId]);

  /**
   * Opening the dropdown after the list failed to load. A second request is
   * pointless while one is running or once the list is populated, so this is
   * a retry rather than a fetch on every tap.
   */
  const reloadServicesIfEmpty = useCallback(() => {
    if (services.length || isLoadingServices) {
      return;
    }

    fetchServices();
  }, [services.length, isLoadingServices, fetchServices]);

  const fetchForm = useCallback(async (serviceId: number) => {
    setIsLoadingForm(true);
    // Drop the previous service's template straight away, otherwise it stays
    // on screen for the whole request.
    setForm(null);
    setIsFormAvailable(true);

    try {
      const response: any = await APIKit().get(
        API_END_POINTS.quotationFormByService(serviceId),
      );
      console.log(
        'QUOTATION_FORM_RESPONSE ===>',
        serviceId,
        response?.status,
        JSON.stringify(response?.data, null, 2),
      );

      const payload = response?.data?.data;
      const available = payload?.available !== false;

      setIsFormAvailable(available);

      if (!available || !payload?.form) {
        setForm(null);
        return;
      }

      setForm({
        ...payload.form,
        fields: sortByDisplayOrder(payload.form.fields ?? []),
      });
    } catch (error: any) {
      console.log(
        'QUOTATION_FORM_ERROR ===>',
        serviceId,
        JSON.stringify(error?.response?.data ?? error?.message),
      );
      setForm(null);
      showToast('error', error?.message ?? 'Could not load the form', '');
    } finally {
      setIsLoadingForm(false);
    }
  }, []);

  const fetchDetail = useCallback(async (id: string) => {
    setIsLoadingDetail(true);

    try {
      const response: any = await APIKit().get(
        API_END_POINTS.quotationRequestById(id),
      );
      console.log(
        'QUOTATION_DETAIL_RESPONSE ===>',
        response?.status,
        JSON.stringify(response?.data),
      );

      const detail: QuotationRequestDetail | undefined = response?.data?.data;

      if (!detail) {
        throw new Error('Quote not found');
      }

      setPrefill(toAnswers(detail));
      // Selecting the service triggers the matching form fetch.
      setSelectedServiceId(detail.serviceId);
    } catch (error: any) {
      console.log(
        'QUOTATION_DETAIL_ERROR ===>',
        JSON.stringify(error?.response?.data ?? error?.message),
      );
      setIsLoadingForm(false);
      showToast('error', error?.message ?? 'Could not load the quote', '');
    } finally {
      setIsLoadingDetail(false);
    }
  }, []);

  useEffect(() => {
    fetchServices();
  }, [fetchServices]);

  useEffect(() => {
    if (!quoteId) {
      return;
    }

    fetchDetail(quoteId);
  }, [quoteId, fetchDetail]);

  useEffect(() => {
    if (selectedServiceId === null) {
      return;
    }

    fetchForm(selectedServiceId);
  }, [selectedServiceId, fetchForm]);

  return {
    services,
    reloadServicesIfEmpty,
    selectedServiceId,
    setSelectedServiceId,
    form,
    isFormAvailable,
    prefill,
    isLoadingServices,
    isLoadingForm,
    isLoadingDetail,
  };
};
