import { ms } from 'react-native-size-matters';

const FONTS = {
  // 400
  txtStyleFuturaRegular: (fontSize: number, fontColor: string) => ({
    fontFamily: 'GeneralSans-Regular',
    fontSize: ms(fontSize),
    color: fontColor,
    fontWeight: '400' as const,
  }),

  // 500
  txtStyleFuturaMedium: (fontSize: number, fontColor: string) => ({
    fontFamily: 'GeneralSans-Medium',
    fontSize: ms(fontSize),
    color: fontColor,
    fontWeight: '500' as const,
  }),

  // 600
  txtStyleFuturaSemiBold: (fontSize: number, fontColor: string) => ({
    fontFamily: 'GeneralSans-Semibold',
    fontSize: ms(fontSize),
    color: fontColor,
    fontWeight: '600' as const,
  }),

  txtStyleFuturaBold: (fontSize: number, fontColor: string) => ({
    fontFamily: 'GeneralSans-Bold',
    fontSize: ms(fontSize),
    color: fontColor,
  }),
};

export default FONTS;
