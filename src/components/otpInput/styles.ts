import { StyleSheet } from "react-native"
import { scale } from "react-native-size-matters"
import { COLORS, FONTS } from "../../themes"


export const styles = StyleSheet.create({
    otpContainer: {
        flexDirection: 'row',
        width: '100%',
        paddingRight: scale(4),
        marginBottom: 10,
    },
    inputBox: {
        flex: 1,
        minWidth: 0,
        height: scale(56),
        borderWidth: 1,
        borderColor: COLORS.borderGrey,
        borderRadius: scale(14),
        paddingHorizontal: 0,
        textAlign: 'center',
        textAlignVertical: 'center',
        ...FONTS.txtStyleFuturaMedium(18, COLORS.black1),
    },
    inputBoxGap: {
        marginRight: scale(6),
    },
    error: {
        borderColor: '#DF2729',
        backgroundColor: '#6b10111a',
        color: '#DF2729',
    },
    focusedInputBox: {
        borderColor: '#232323',
    },
    errorText: {
        ...FONTS.txtStyleFuturaMedium(10, COLORS.red_1),
        textAlign: 'center',
        marginBottom: 20
    },
    errorContainer: {
        height: 50,
    }
})
