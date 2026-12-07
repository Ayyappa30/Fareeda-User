// core
import React, {useEffect} from 'react';
import {Text, TouchableWithoutFeedback, View} from 'react-native';

// styles and themes
import {COLORS} from '../../themes';
import {styles} from './styles';

interface Step {
  label: string;
  key: string;
  activeIcon: any;
  inActiveIcon: any;
  completedIcon: any;
}

interface StepIndicatorProps {
  steps: Step[];
  currentStep: number;
  setCurrentStep?: (step: number) => void;
}

const StepIndicator: React.FC<StepIndicatorProps> = ({
  steps,
  currentStep,
  setCurrentStep,
}) => {
  const [textWidth, setTextWidth] = React.useState<
    Record<string, {text: number}>
  >({});

  useEffect(() => {
    const textWidthMap: Record<string, {text: number}> = {};
    steps.forEach(step => {
      const text = step.label;
      const textSize = text.length * 10; // Assuming each character is approximately 12 pixels wide
      textWidthMap[step.label] = {text: textSize};
    });
    setTextWidth(textWidthMap);
  }, [steps]);

  return (
    <View style={styles.stepContainer}>
      {steps.map((step, index) => (
        <View key={step.key}>
          <View style={styles.stepWrapper}>
            <TouchableWithoutFeedback
              onPress={() => {
                setCurrentStep && setCurrentStep(index);
              }}>
              <View
                style={[
                  styles.circle,
                  currentStep > index
                    ? styles.completedCircle
                    : currentStep === index && styles.currentCircle,
                ]}>
                {(() => {
                  let icon;
                  if (currentStep > index) {
                    icon = step.completedIcon;
                  } else if (currentStep === index) {
                    icon = step.activeIcon;
                  } else {
                    icon = step.inActiveIcon;
                  }
                  return icon;
                })()}
                <View
                  style={{
                    position: 'absolute',
                    top: 40,
                    width: textWidth[step.label]?.text || 0,
                  }}>
                  <Text
                    style={[
                      currentStep >= index
                        ? styles.activeLabel
                        : styles.inActiveLabel,
                    ]}>
                    {step.label}
                  </Text>
                </View>
              </View>
            </TouchableWithoutFeedback>
            {index < steps.length - 1 && (
              <View
                style={[
                  styles.line,
                  currentStep > index && {backgroundColor: COLORS.primary},
                ]}
              />
            )}
          </View>
        </View>
      ))}
    </View>
  );
};

interface StepFormProps {
  steps: Step[];
  currentStep: number;
}

const StepForm: React.FC<StepFormProps> = ({steps, currentStep}) => {
  return <StepIndicator steps={steps} currentStep={currentStep} />;
};

export default StepForm;
