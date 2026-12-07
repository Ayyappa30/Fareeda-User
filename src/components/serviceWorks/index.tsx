import React from 'react';
import { Image, StyleProp, View, ViewStyle } from 'react-native';

import AppText from '../appText';
import ExpandableText from '../expandableText';
import { COLORS } from '../../themes';
import { styles } from './styles';

type ServiceWorkStep = {
  id: string;
  title: string;
  description?: string | null;
};

type ServiceWorksProps = {
  style?: StyleProp<ViewStyle>;
  steps?: ServiceWorkStep[];
};

const DEFAULT_STEPS: ServiceWorkStep[] = [
  {
    id: 'partner-arrives',
    title: 'Partner Arrives On Time',
    description:
      'Your assigned professional arrives at your scheduled date and time slot',
  },
  {
    id: 'quick-inspection',
    title: 'Quick Inspection',
    description:
      'Partner inspects all affected areas and notes the severity of infestation',
  },
  {
    id: 'treatment-applied',
    title: 'Treatment Applied',
    description:
      'Gel and spray treatment applied room by room as per package scope',
  },
  {
    id: 'final-walkthrough',
    title: 'Final Walkthrough',
    description:
      'Partner does a final walkthrough with you to confirm everything is done',
  },
];

const ServiceWorks = ({ style, steps = DEFAULT_STEPS }: ServiceWorksProps) => (
  <View style={[styles.card, style]}>
    <View style={styles.header}>
      <AppText
        weight="medium"
        size={16}
        color={COLORS.black2}
        style={styles.title}
      >
        How Your{'\n'}Service Works
      </AppText>
      <Image
        source={require('../../assets/service-works.png')}
        style={styles.headerImage}
      />
    </View>

    <View style={styles.divider} />

    <View style={styles.stepsWrap}>
      {steps.map((step, index) => (
        <View key={step.id} style={styles.stepRow}>
          <View style={styles.stepMarkerColumn}>
            <View
              style={[
                styles.connectorLine,
                index === steps.length - 1 && styles.lastConnectorLine,
              ]}
            >
              <View style={styles.midDot} />
            </View>
            <View style={styles.stepCircle}>
              <AppText style={styles.stepNumber}>{index + 1}</AppText>
            </View>
          </View>
          <View style={styles.stepCopy}>
            <AppText
              style={styles.stepTitle}
              numberOfLines={1}
              ellipsizeMode="tail"
            >
              {step.title}
            </AppText>
            {step.description ? (
              <ExpandableText
                text={step.description}
                style={styles.stepDescription}
                linkStyle={styles.stepViewMoreText}
                expandedContainerStyle={styles.stepDescriptionExpanded}
              />
            ) : null}
          </View>
        </View>
      ))}
    </View>
  </View>
);

export default ServiceWorks;
