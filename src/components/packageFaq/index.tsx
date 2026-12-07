import React from 'react';
import { Pressable, StyleProp, View, ViewStyle } from 'react-native';

import ArrowDownFaq from '../../assets/svg/arrow-down-faq.svg';
import ArrowUpFaq from '../../assets/svg/arrow-up-faq.svg';
import AppText from '../appText';
import ExpandableText from '../expandableText';
import { styles } from './styles';

type FaqItem = {
  id: string;
  question: string;
  answer: string;
};

type PackageFaqProps = {
  style?: StyleProp<ViewStyle>;
  data?: FaqItem[];
};

const DEFAULT_FAQS: FaqItem[] = [
  {
    id: 'customized-solutions',
    question: 'Do you offer customized pest control solutions?',
    answer:
      'Yes, if your issue requires special treatment, you can request a custom quote with photos and details through the app.',
  },
  {
    id: 'types-of-pests',
    question: 'What types of pests do you handle?',
    answer:
      'We handle common residential and commercial pest concerns based on the selected service package.',
  },
  {
    id: 'chemical-safety',
    question: 'Are the chemicals used safe for children and pets?',
    answer:
      'Our partners follow package safety instructions and will guide you on any precautions before service.',
  },
  {
    id: 'service-duration',
    question: 'How long does the pest control service take?',
    answer:
      'Service duration depends on the property size and selected package scope.',
  },
  {
    id: 'leave-home',
    question: 'Do I need to leave my home during the service?',
    answer:
      'Your service partner will advise based on the treatment type and room access needed.',
  },
];

const Chevron = ({ expanded }: { expanded: boolean }) => (
  <View style={styles.chevronWrap}>
    {expanded ? (
      <ArrowUpFaq width={14} height={14} />
    ) : (
      <ArrowDownFaq width={14} height={14} />
    )}
  </View>
);

const PackageFaq = ({ style, data = DEFAULT_FAQS }: PackageFaqProps) => {
  const [expandedId, setExpandedId] = React.useState('');

  React.useEffect(() => {
    setExpandedId('');
  }, [data]);

  return (
    <View style={[styles.card, style]}>
      <AppText style={styles.title}>Frequently asked questions</AppText>
      <View style={styles.divider} />

      <View style={styles.list}>
        {data.map((item, index) => {
          const expanded = item.id === expandedId;

          return (
            <View
              key={item.id}
              style={[
                styles.faqItem,
                index === data.length - 1 && styles.lastFaqItem,
              ]}
            >
              <Pressable
                style={styles.questionRow}
                onPress={() => setExpandedId(expanded ? '' : item.id)}
              >
                <AppText style={styles.questionText}>
                  {item.question}
                </AppText>
                <Chevron expanded={expanded} />
              </Pressable>
              {expanded ? (
                <ExpandableText
                  text={item.answer}
                  style={styles.answerText}
                  linkStyle={styles.answerViewMoreText}
                />
              ) : null}
            </View>
          );
        })}
      </View>
    </View>
  );
};

export default PackageFaq;
