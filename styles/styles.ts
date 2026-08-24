import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
    container: {
        flex: 1,
    },

    center: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },

    content: {
        flexGrow: 1,
        width: '100%',
        padding: 16,
        paddingBottom: 32,
        alignItems: 'center',
        justifyContent: 'center',
    },

    contentInner: {
        width: '100%',
        maxWidth: 700,
    },

    header: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 16,
        padding: 8,
    },

    backButton: {
        width: 40,
        height: 40,
        alignItems: 'center',
        justifyContent: 'center',
    },

    headerSpacer: {
        width: 40,
    },

    title: {
        flex: 1,
        textAlign: 'center',
        fontSize: 22,
        fontWeight: '700',
    },

    card: {
        padding: 20,
        width: '100%',
        maxWidth: 800,
        maxHeight: '100%',
        alignSelf: 'center',
        borderRadius: 16,
        borderWidth: 1,
        overflow: 'hidden',
    },

    membersButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        borderWidth: 1,
        borderRadius: 10,
        padding: 14,
        marginBottom: 24,
    },

    membersText: {
        fontSize: 16,
        fontWeight: '600',
    },

    fieldContainer: {
        marginBottom: 20,
    },

    label: {
        fontSize: 14,
        fontWeight: '600',
        marginBottom: 8,
    },

    input: {
        borderWidth: 1,
        borderRadius: 10,
        paddingHorizontal: 14,
        paddingVertical: 12,
        fontSize: 16,
    },

    descriptionInput: {
        minHeight: 120,
    },

    actions: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        gap: 12,
        marginTop: 8,
    },

    actionButton: {
        flex: 1,
        minHeight: 48,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'row',
        gap: 8,
    },

    deleteButton: {
        borderWidth: 1,
    },

    deleteButtonText: {
        fontSize: 15,
        fontWeight: '700',
    },

    saveButtonText: {
        color: '#fff',
        fontSize: 15,
        fontWeight: '700',
    },

    body: {
        gap: 20,
    },

    groupName: {
        fontSize: 32,
        fontWeight: '700',
    },

    memberCount: {
        fontSize: 15,
        fontWeight: '600',
    },

    description: {
        fontSize: 16,
        lineHeight: 24,
    },

    button: {
        flex: 1,
        minHeight: 48,
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 16,
    },

    cancelButton: {
        borderWidth: 1,
    },

    buttonText: {
        fontSize: 15,
        fontWeight: '700',
    },

    pressed: {
        opacity: 0.65,
    },

    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.55)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },

    dialog: {
        width: '100%',
        maxWidth: 450,
        maxHeight: '80%',
        minHeight: 480,
        borderRadius: 16,
        overflow: 'hidden',
        elevation: 10,
        shadowOffset: {
            width: 0,
            height: 5,
        },
        shadowOpacity: 0.25,
        shadowRadius: 10,
    },

    membersList: {
        paddingHorizontal: 16,
        width: '100%',
    },

    memberItem: {
        minHeight: 64,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        width: '100%',
        paddingHorizontal: 16,
        borderBottomColor: '#ccc',
        borderBottomWidth: StyleSheet.hairlineWidth,
    },

    memberInfo: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        marginRight: 8,
        justifyContent: 'space-between',
    },

    avatar: {
        width: 40,
        height: 40,
        borderRadius: 20,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 12,
    },

    avatarText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '700',
    },

    nameContainer: {
        flex: 1,
    },

    memberName: {
        fontSize: 15,
        fontWeight: '600',
    },

    roleText: {
        fontSize: 12,
        marginTop: 2,
    },

    iconButton: {
        width: 40,
        height: 40,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 20,
    },

    inviteContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        padding: 20,
        gap: 16,
        minHeight: 280,
    },

    inviteTitle: {
        fontSize: 15,
        fontWeight: '600',
        textAlign: 'center',
    },

    linkContainer: {
        width: '100%',
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },

    link: {
        flex: 1,
        fontSize: 13,
    },

    copyButton: {
        width: 42,
        height: 42,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 21,
    },

    qrContainer: {
        padding: 12,
        borderRadius: 8,
    },

    emptyText: {
        textAlign: 'center',
        fontSize: 15,
        paddingVertical: 40,
    },

    footer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: 10,
        padding: 16,
        borderTopWidth: 1,
    },

    footerButton: {
        minHeight: 44,
        flex: 1,
        borderRadius: 8,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
        paddingHorizontal: 12,
    },

    outlinedButton: {
        borderWidth: 1,
    },

    footerButtonText: {
        fontSize: 14,
        fontWeight: '600',
        textAlign: 'center',
    },

    status: {
        borderWidth: 1,
        borderRadius: 5,
        paddingHorizontal: 6,
        paddingVertical: 3,
        fontSize: 12,
    },

    deleteText: {
        fontSize: 15,
        fontWeight: '700',
    },

    saveText: {
        color: '#fff',
        fontSize: 15,
        fontWeight: '700',
    },

    loading: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },

    backText: {
        fontSize: 36,
        lineHeight: 36,
    },

    group: {
        fontSize: 14,
        color: "#777",
    },

    topRow: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 8,
    },

    dateContainer: {
        flexDirection: "row",
        alignItems: "center",
        flexShrink: 1,
    },

    date: {
        fontSize: 13,
        fontWeight: "500",
        flexShrink: 1,
    },

    icon: {
        marginRight: 5,
    },

    section: {
        flexDirection: "row",
        alignItems: "flex-start",
        borderWidth: 1,
        borderColor: "#ddd",
        borderRadius: 8,
        padding: 14,
    },

    secondaryText: {
        flex: 1,
        color: "#666",
        fontSize: 14,
        lineHeight: 21,
    },

    screen: {
        flex: 1,
    },

    formContainer: {
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 0,
        top: '25%',
    },

    scrollContent: {
        paddingHorizontal: 24,
        paddingTop: 24,
        paddingBottom: 32,
    },

    forgotPassword: {
        fontSize: 14,
        marginBottom: 24,
    },

    registerRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 24,
    },

    registerText: {
        fontSize: 14,
    },
});