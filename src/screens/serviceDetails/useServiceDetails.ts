import { useCallback, useEffect, useMemo, useState } from 'react';

import { useAppDispatch, useAppSelector } from '../../redux/hooks';
import {
  getServiceFullDetailsRequest,
  getServiceTopPerformersRequest,
  ServiceDetailsData,
  ServiceDetailsPackage,
  ServiceTopPerformer,
} from '../../redux/slices/serviceSlice';

type UseServiceDetailsState = {
  data: ServiceDetailsData | null;
  topPerformers: ServiceTopPerformer[];
  error: string;
  isLoading: boolean;
  refetch: () => Promise<void>;
};

export type { ServiceDetailsData, ServiceDetailsPackage, ServiceTopPerformer };

export const useServiceDetails = (
  serviceId?: string | number,
): UseServiceDetailsState => {
  const dispatch = useAppDispatch();
  const {
    error,
    getServiceFullDetailsIsLoading,
    getServiceTopPerformersIsLoading,
    serviceDetails,
    topPerformers,
  } = useAppSelector(state => state.service);
  const serviceKey = useMemo(
    () =>
      serviceId === undefined || serviceId === null ? '' : String(serviceId),
    [serviceId],
  );
  const [loadedServiceKey, setLoadedServiceKey] = useState('');

  const fetchServiceDetails = useCallback(async () => {
    const currentServiceId = serviceId;

    if (
      currentServiceId === undefined ||
      currentServiceId === null ||
      !serviceKey
    ) {
      setLoadedServiceKey('');
      return;
    }

    await Promise.all([
      dispatch(getServiceFullDetailsRequest({ serviceId: currentServiceId })),
      dispatch(
        getServiceTopPerformersRequest({
          serviceId: currentServiceId,
          limit: 10,
        }),
      ),
    ]);
    setLoadedServiceKey(serviceKey);
  }, [dispatch, serviceId, serviceKey]);

  useEffect(() => {
    let isActive = true;

    const fetchCurrentServiceDetails = async () => {
      const currentServiceId = serviceId;

      if (
        currentServiceId === undefined ||
        currentServiceId === null ||
        !serviceKey
      ) {
        setLoadedServiceKey('');
        return;
      }

      setLoadedServiceKey('');
      await Promise.all([
        dispatch(getServiceFullDetailsRequest({ serviceId: currentServiceId })),
        dispatch(
          getServiceTopPerformersRequest({
            serviceId: currentServiceId,
            limit: 10,
          }),
        ),
      ]);

      if (isActive) {
        setLoadedServiceKey(serviceKey);
      }
    };

    fetchCurrentServiceDetails();

    return () => {
      isActive = false;
    };
  }, [dispatch, serviceId, serviceKey]);

  const hasLoadedCurrentService =
    !serviceKey || loadedServiceKey === serviceKey;

  return {
    data: hasLoadedCurrentService ? serviceDetails : null,
    topPerformers: hasLoadedCurrentService ? topPerformers : [],
    error: !serviceKey ? 'Service id is missing' : error,
    isLoading:
      Boolean(serviceKey) &&
      (!hasLoadedCurrentService ||
        getServiceFullDetailsIsLoading ||
        getServiceTopPerformersIsLoading),
    refetch: fetchServiceDetails,
  };
};
