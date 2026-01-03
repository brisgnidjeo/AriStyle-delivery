import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Linking, Image, ActivityIndicator, Alert } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import api from '../services/api';
import { useTheme } from '../contexts/ThemeContext';

export default function DeliveryDetailScreen({ route, navigation }: any) {
    const { delivery: initialDelivery } = route.params || {};
    const [delivery, setDelivery] = useState(initialDelivery);
    const [loading, setLoading] = useState(false);
    const [proofPhoto, setProofPhoto] = useState<string | null>(null);
    const [isSigned, setIsSigned] = useState(false);
    const [qrScanned, setQrScanned] = useState(false);

    const { colors, theme } = useTheme();
    const insets = useSafeAreaInsets();

    if (!delivery) {
        return (
            <View style={[styles.container, { backgroundColor: colors.background, justifyContent: 'center' }]}>
                <Text style={{ color: colors.danger, fontSize: 16, textAlign: 'center' }}>
                    Erreur: Aucune donnée de livraison
                </Text>
            </View>
        );
    }

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'delivered': return colors.success;
            case 'picked_up': return colors.info;
            case 'assigned': return colors.warning;
            default: return colors.textSecondary;
        }
    };

    const getStatusLabel = (status: string) => {
        switch (status) {
            case 'delivered': return 'Livré';
            case 'picked_up': return 'En cours';
            case 'assigned': return 'Assigné';
            default: return 'En attente';
        }
    };

    const openMaps = async () => {
        console.log('Opening maps for:', delivery.lat, delivery.lng);
        if (delivery.lat && delivery.lng) {
            const url = `https://www.google.com/maps/dir/?api=1&destination=${delivery.lat},${delivery.lng}`;
            try {
                const supported = await Linking.canOpenURL(url);
                if (supported) {
                    await Linking.openURL(url);
                } else {
                    Alert.alert('Erreur', 'Impossible d\'ouvrir Google Maps');
                    console.error("Don't know how to open URI: " + url);
                }
            } catch (err) {
                console.error('An error occurred', err);
                Alert.alert('Erreur', 'Une erreur est survenue lors de l\'ouverture de la carte');
            }
        } else {
            Alert.alert('Info', 'Coordonnées GPS manquantes');
        }
    };

    const takePhoto = async () => {
        const { status } = await ImagePicker.requestCameraPermissionsAsync();
        if (status !== 'granted') {
            Alert.alert('Erreur', 'Permission de caméra refusée');
            return;
        }

        const result = await ImagePicker.launchCameraAsync({
            allowsEditing: true,
            aspect: [4, 3],
            quality: 0.5,
            base64: true,
        });

        if (!result.canceled) {
            setProofPhoto(`data:image/jpeg;base64,${result.assets[0].base64}`);
        }
    };

    const simulateSignature = () => {
        setIsSigned(true);
        Alert.alert('Succès', 'Signature client capturée');
    };

    const simulateQR = () => {
        setQrScanned(true);
        Alert.alert('Succès', 'Code QR scanné');
    };

    const confirmAction = async (newStatus: string) => {
        setLoading(true);
        try {
            const payload: any = { status: newStatus };

            if (newStatus === 'delivered') {
                payload.proof_photo = proofPhoto;
                payload.proof_signature = isSigned ? 'SIGNED_BASE64_PLACEHOLDER' : null;
                payload.proof_qr = qrScanned ? `QR_${delivery.id}` : null;
            }

            const response = await api.put(`/deliveries/${delivery.id}`, payload);
            setDelivery(response.data);
            Alert.alert('Succès', `Livraison mise à jour: ${getStatusLabel(newStatus)}`);

            if (newStatus === 'delivered') {
                navigation.goBack();
            }
        } catch (error) {
            console.error('Error updating delivery:', error);
            Alert.alert('Erreur', 'Impossible de mettre à jour la livraison');
        } finally {
            setLoading(false);
        }
    };

    const canDeliver = proofPhoto || isSigned || qrScanned;

    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            <StatusBar style={theme === 'dark' ? 'light' : 'dark'} />

            {/* Header */}
            <View style={[styles.header, { backgroundColor: colors.card, paddingTop: insets.top + 10 }]}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                    <Ionicons name="arrow-back" size={24} color={colors.text} />
                </TouchableOpacity>
                <Text style={[styles.headerTitle, { color: colors.text }]}>Détails de livraison</Text>
                <View style={styles.placeholder} />
            </View>

            <ScrollView style={styles.content} contentContainerStyle={{ paddingBottom: insets.bottom + 20 }}>
                {/* Status Card */}
                <View style={[styles.statusCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                    <View style={[styles.statusIndicator, { backgroundColor: getStatusColor(delivery.status) }]} />
                    <View style={styles.statusInfo}>
                        <Text style={[styles.statusLabel, { color: colors.textSecondary }]}>Statut actuel</Text>
                        <Text style={[styles.statusValue, { color: colors.text }]}>{getStatusLabel(delivery.status)}</Text>
                    </View>
                </View>

                {/* Proof Section if Picked Up */}
                {delivery.status === 'picked_up' && (
                    <View style={styles.section}>
                        <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>Preuves de livraison requises</Text>
                        <View style={styles.proofGrid}>
                            <TouchableOpacity
                                style={[
                                    styles.proofBtn,
                                    { backgroundColor: qrScanned ? colors.primary : colors.card, borderColor: qrScanned ? colors.primary : colors.border }
                                ]}
                                onPress={simulateQR}
                            >
                                <Ionicons name="qr-code-outline" size={24} color={qrScanned ? "#fff" : colors.primary} />
                                <Text style={[styles.proofBtnText, { color: qrScanned ? "#fff" : colors.textSecondary }]}>Scanner QR</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={[
                                    styles.proofBtn,
                                    { backgroundColor: isSigned ? colors.primary : colors.card, borderColor: isSigned ? colors.primary : colors.border }
                                ]}
                                onPress={simulateSignature}
                            >
                                <Ionicons name="pencil-outline" size={24} color={isSigned ? "#fff" : colors.primary} />
                                <Text style={[styles.proofBtnText, { color: isSigned ? "#fff" : colors.textSecondary }]}>Signature</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={[
                                    styles.proofBtn,
                                    { backgroundColor: proofPhoto ? colors.primary : colors.card, borderColor: proofPhoto ? colors.primary : colors.border }
                                ]}
                                onPress={takePhoto}
                            >
                                <Ionicons name="camera-outline" size={24} color={proofPhoto ? "#fff" : colors.primary} />
                                <Text style={[styles.proofBtnText, { color: proofPhoto ? "#fff" : colors.textSecondary }]}>Photo</Text>
                            </TouchableOpacity>
                        </View>

                        {proofPhoto && (
                            <Image source={{ uri: proofPhoto }} style={styles.previewImage} />
                        )}

                        <TouchableOpacity
                            style={[
                                styles.deliverBtn,
                                { backgroundColor: !canDeliver ? colors.border : colors.success }
                            ]}
                            onPress={() => confirmAction('delivered')}
                            disabled={!canDeliver || loading}
                        >
                            {loading ? (
                                <ActivityIndicator color="#fff" />
                            ) : (
                                <Text style={[styles.deliverBtnText, { color: !canDeliver ? colors.textSecondary : '#fff' }]}>
                                    Confirmer la livraison
                                </Text>
                            )}
                        </TouchableOpacity>
                    </View>
                )}

                {/* Pick up Action if Assigned */}
                {delivery.status === 'assigned' && (
                    <View style={styles.section}>
                        <TouchableOpacity
                            style={[styles.pickUpBtn, { backgroundColor: colors.info }]}
                            onPress={() => confirmAction('picked_up')}
                            disabled={loading}
                        >
                            {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.pickUpBtnText}>Récupérer le colis</Text>}
                        </TouchableOpacity>
                    </View>
                )}

                {/* Customer Info */}
                <View style={styles.section}>
                    <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>Client</Text>
                    <View style={[styles.infoCard, { backgroundColor: colors.card }]}>
                        <View style={styles.infoRow}>
                            <Ionicons name="person-outline" size={20} color={colors.textSecondary} />
                            <Text style={[styles.infoText, { color: colors.text }]}>{delivery.customer_name || 'N/A'}</Text>
                        </View>
                    </View>
                </View>

                {/* Address */}
                <View style={styles.section}>
                    <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>Adresse de livraison</Text>
                    <View style={[styles.infoCard, { backgroundColor: colors.card }]}>
                        <View style={styles.infoRow}>
                            <Ionicons name="location-outline" size={20} color={colors.textSecondary} />
                            <Text style={[styles.infoText, { color: colors.text }]}>{delivery.address || 'N/A'}</Text>
                        </View>
                        {delivery.lat && delivery.lng && (
                            <View style={[styles.coordinates, { borderTopColor: colors.border }]}>
                                <Text style={[styles.coordText, { color: colors.textSecondary }]}>
                                    {Number(delivery.lat).toFixed(6)}°, {Number(delivery.lng).toFixed(6)}°
                                </Text>
                            </View>
                        )}
                    </View>
                </View>

                {/* Order Info */}
                <View style={styles.section}>
                    <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>Informations de commande</Text>
                    <View style={[styles.infoCard, { backgroundColor: colors.card }]}>
                        <View style={styles.detailRow}>
                            <Text style={[styles.detailLabel, { color: colors.textSecondary }]}>Numéro de commande</Text>
                            <Text style={[styles.detailValue, { color: colors.text }]}>#{delivery.id}</Text>
                        </View>
                    </View>
                </View>

                {/* Actions */}
                <View style={styles.actionsSection}>
                    <TouchableOpacity
                        style={[styles.actionButton, styles.primaryAction, { backgroundColor: colors.primary }]}
                        onPress={openMaps}
                        disabled={!delivery.lat || !delivery.lng}
                    >
                        <Ionicons name="navigate" size={22} color="#fff" />
                        <Text style={styles.primaryActionText}>Ouvrir dans Maps</Text>
                    </TouchableOpacity>

                    <View style={styles.secondaryActions}>
                        <TouchableOpacity
                            style={[styles.secondaryAction, { backgroundColor: colors.card }]}
                            onPress={() => {
                                const phone = '0600000000'; // Placeholder as DB has no phone
                                Linking.openURL(`tel:${phone}`);
                            }}
                        >
                            <Ionicons name="call" size={22} color={colors.success} />
                            <Text style={[styles.secondaryActionText, { color: colors.success }]}>Appeler</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.secondaryAction, { backgroundColor: colors.card }]}
                            onPress={() => {
                                const phone = '0600000000';
                                Linking.openURL(`sms:${phone}`);
                            }}
                        >
                            <Ionicons name="chatbubble-outline" size={22} color={colors.info} />
                            <Text style={[styles.secondaryActionText, { color: colors.info }]}>Message</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingBottom: 16,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
        zIndex: 10,
    },
    backBtn: {
        width: 40,
        height: 40,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 20,
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: 'bold',
    },
    placeholder: {
        width: 40,
    },
    content: {
        flex: 1,
        padding: 20,
    },
    statusCard: {
        flexDirection: 'row',
        borderRadius: 16,
        padding: 20,
        marginBottom: 24,
        alignItems: 'center',
        borderWidth: 1,
    },
    statusIndicator: {
        width: 12,
        height: 12,
        borderRadius: 6,
        marginRight: 16,
    },
    statusInfo: {
        flex: 1,
    },
    statusLabel: {
        fontSize: 12,
        marginBottom: 4,
    },
    statusValue: {
        fontSize: 20,
        fontWeight: 'bold',
    },
    section: {
        marginBottom: 24,
    },
    sectionTitle: {
        fontSize: 14,
        fontWeight: '600',
        marginBottom: 12,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    infoCard: {
        borderRadius: 12,
        padding: 16,
    },
    infoRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    infoText: {
        flex: 1,
        fontSize: 15,
        lineHeight: 22,
    },
    coordinates: {
        marginTop: 12,
        paddingTop: 12,
        borderTopWidth: 1,
    },
    coordText: {
        fontSize: 12,
        fontFamily: 'monospace',
    },
    detailRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    detailLabel: {
        fontSize: 14,
    },
    detailValue: {
        fontSize: 14,
        fontWeight: '600',
    },
    actionsSection: {
        marginTop: 12,
        marginBottom: 40,
    },
    actionButton: {
        borderRadius: 12,
        padding: 16,
        alignItems: 'center',
        marginBottom: 12,
    },
    primaryAction: {
        flexDirection: 'row',
        gap: 8,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        elevation: 4,
    },
    primaryActionText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#fff',
    },
    secondaryActions: {
        flexDirection: 'row',
        gap: 12,
    },
    secondaryAction: {
        flex: 1,
        borderRadius: 12,
        padding: 16,
        alignItems: 'center',
        gap: 8,
    },
    secondaryActionText: {
        fontSize: 13,
        fontWeight: '600',
    },
    proofGrid: {
        flexDirection: 'row',
        gap: 10,
        marginBottom: 20,
    },
    proofBtn: {
        flex: 1,
        borderRadius: 12,
        padding: 12,
        alignItems: 'center',
        borderWidth: 1,
        gap: 6,
    },
    proofBtnText: {
        fontSize: 11,
        fontWeight: '600',
    },
    previewImage: {
        width: '100%',
        height: 200,
        borderRadius: 12,
        marginBottom: 20,
    },
    deliverBtn: {
        borderRadius: 12,
        padding: 16,
        alignItems: 'center',
    },
    deliverBtnText: {
        fontSize: 16,
        fontWeight: '700',
    },
    pickUpBtn: {
        borderRadius: 12,
        padding: 16,
        alignItems: 'center',
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        elevation: 4,
    },
    pickUpBtnText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '700',
    },
});
