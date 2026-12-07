import React from 'react';
import {
  GestureResponderEvent,
  StyleProp,
  TextStyle,
  View,
  ViewStyle,
} from 'react-native';

import { COLORS, FONTS } from '../../themes';
import AppText from '../appText';

type ExpandableTextProps = {
  text?: string | null;
  style?: StyleProp<TextStyle>;
  linkStyle?: StyleProp<TextStyle>;
  expandedContainerStyle?: StyleProp<ViewStyle>;
  numberOfLines?: number;
};

const ExpandableText = ({
  text,
  style,
  linkStyle,
  expandedContainerStyle,
  numberOfLines = 2,
}: ExpandableTextProps) => {
  const [isExpanded, setIsExpanded] = React.useState(false);
  const [measuredLineCount, setMeasuredLineCount] = React.useState(0);
  const [collapsedPreview, setCollapsedPreview] = React.useState('');

  React.useEffect(() => {
    setIsExpanded(false);
    setMeasuredLineCount(0);
    setCollapsedPreview('');
  }, [text]);

  if (!text) {
    return null;
  }

  const normalizedText = text.replace(/\s+/g, ' ').trim();
  const isLong =
    measuredLineCount > numberOfLines ||
    normalizedText.length > 45 * numberOfLines;
  const previewText =
    collapsedPreview ||
    `${normalizedText.slice(0, numberOfLines * 40).trimEnd()} `;

  const handleExpandToggle = (event: GestureResponderEvent) => {
    event.stopPropagation();
    setIsExpanded(currentValue => !currentValue);
  };

  return (
    <View style={[styles.wrap, isExpanded ? expandedContainerStyle : null]}>
      {!collapsedPreview ? (
        <AppText
          style={[style, styles.measureText]}
          onTextLayout={event => {
            const lines = event.nativeEvent.lines;
            const lineCount = lines.length;

            setMeasuredLineCount(currentLineCount =>
              currentLineCount >= lineCount ? currentLineCount : lineCount,
            );

            if (lineCount > numberOfLines) {
              const visibleText = lines
                .slice(0, numberOfLines)
                .map(line => line.text)
                .join(' ')
                .replace(/\s+/g, ' ')
                .trim();
              const nextPreview = visibleText.slice(0, -18).trimEnd();

              if (nextPreview) {
                setCollapsedPreview(`${nextPreview} `);
              }
            }
          }}
        >
          {text}
        </AppText>
      ) : null}
      <AppText
        style={style}
        numberOfLines={isExpanded || !isLong ? undefined : numberOfLines}
        ellipsizeMode="tail"
      >
        {isExpanded || !isLong ? text : previewText}
        {isLong ? (
          <AppText
            style={[styles.viewMoreText, linkStyle]}
            onPress={handleExpandToggle}
          >
            {isExpanded ? ' View Less' : '... View More'}
          </AppText>
        ) : null}
      </AppText>
    </View>
  );
};

const styles = {
  wrap: {
    width: '100%',
  },
  measureText: {
    position: 'absolute',
    left: 0,
    right: 0,
    opacity: 0,
    zIndex: -1,
  } as TextStyle,
  viewMoreText: {
    ...FONTS.txtStyleFuturaRegular(12, COLORS.primary),
    letterSpacing: -0.5,
  } as TextStyle,
};

export default ExpandableText;
