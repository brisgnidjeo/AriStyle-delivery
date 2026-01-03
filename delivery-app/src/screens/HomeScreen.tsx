import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, RefreshControl, StatusBar as RNStatusBar, Linking } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import api from '../services/api';
import { useTheme } from '../contexts/ThemeContext';

export default function HomeScreen({ route, navigation }: any) {
    const user = route.params?.user || { id: 1, first_name: 'Ahmed' };
    const { colors, theme } = useTheme();
    const insets = useSafeAreaInsets();

    const [deliveries, setDeliveries] = useState<any[]>([]);
    const [refreshing, setRefreshing] = useState(false);
    const [isTracking, setIsTracking] = useState(false);

    const fetchDeliveries = async () => {
        try {
            const response = await api.get(`/deliveries?driver_id=${user.id}`);
            setDeliveries(response.data);
        } catch (error) {
            console.error('Error fetching deliveries:', error);
        }
    };

    const startTracking = async () => {
        try {
            let { status } = await Location.requestForegroundPermissionsAsync();
            if (status !== 'granted') {
                console.error('Permission to access location was denied');
                return;
            }

            setIsTracking(true);

            // Initial position envoi
            let location = await Location.getCurrentPositionAsync({});
            sendPosition(location.coords.latitude, location.coords.longitude);

            // Watch position for changes
            await Location.watchPositionAsync(
                {
                    accuracy: Location.Accuracy.High,
                    timeInterval: 10000,
                    distanceInterval: 10,
                },
                (location) => {
                    sendPosition(location.coords.latitude, location.coords.longitude);
                }
            );
        } catch (error) {
            console.error('Error starting location tracking:', error);
        }
    };

    const sendPosition = async (latitude: number, longitude: number) => {
        try {
            await api.post('/positions', {
                driver_id: user.id,
                latitude,
                longitude,
                accuracy: 0
            });
            console.log(`Position sent: ${latitude}, ${longitude}`);
        } catch (error) {
            console.error('Error sending position to backend:', error);
        }
    };

    useEffect(() => {
        fetchDeliveries();
        startTracking();
    }, []);

    const onRefresh = React.useCallback(() => {
        setRefreshing(true);
        fetchDeliveries().finally(() => setRefreshing(false));
    }, []);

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

    const renderItem = ({ item }: any) => (
        <TouchableOpacity
            style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}
            activeOpacity={0.9}
            onPress={() => navigation.navigate('DeliveryDetail', { delivery: item })}
        >
            <View style={styles.cardHeader}>
                <View>
                    <Text style={[styles.orderId, { color: colors.primary }]}>#{item.id}</Text>
                    <Text style={[styles.customerName, { color: colors.text }]}>{item.customer_name}</Text>
                </View>
                <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) + '20' }]}>
                    <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>
                        {getStatusLabel(item.status)}
                    </Text>
                </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.addressContainer}>
                <View style={[styles.iconBox, { backgroundColor: colors.background }]}>
                    <Ionicons name="location" size={18} color={colors.primary} />
                </View>
                <Text style={[styles.addressText, { color: colors.textSecondary }]} numberOfLines={2}>
                    {item.address}
                </Text>
            </View>

            <View style={styles.actionRow}>
                <TouchableOpacity
                    style={[styles.actionButton, { backgroundColor: colors.background }]}
                    onPress={() => {
                        const url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(item.address)}`;
                        Linking.canOpenURL(url).then(supported => {
                            if (supported) {
                                Linking.openURL(url);
                            } else {
                                console.log("Don't know how to open URI: " + url);
                            }
                        });
                    }}
                >
                    <Ionicons name="navigate" size={18} color={colors.primary} />
                    <Text style={[styles.actionButtonText, { color: colors.primary }]}>Itinéraire</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={[styles.actionButton, { backgroundColor: colors.background }]}
                    onPress={() => {
                        const phone = '0600000000';
                        Linking.openURL(`sms:${phone}`);
                    }}
                >
                    <Ionicons name="chatbubble-ellipses-outline" size={18} color={colors.info} />
                    <Text style={[styles.actionButtonText, { color: colors.info }]}>Message</Text>
                </TouchableOpacity>
            </View>
        </TouchableOpacity>
    );

    const pending = deliveries.filter(d => d.status === 'pending' || d.status === 'assigned').length;
    const inProgress = deliveries.filter(d => d.status === 'picked_up').length;
    const completed = deliveries.filter(d => d.status === 'delivered').length;

    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            <StatusBar style={theme === 'dark' ? 'light' : 'dark'} />

            <View style={[styles.headerContainer, { paddingTop: insets.top + 20, backgroundColor: colors.card }]}>
                <View style={styles.headerTop}>
                    <View>
                        <Text style={[styles.greeting, { color: colors.text }]}>Bonjour, {user.first_name}</Text>
                        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
                            {deliveries.length} livraison(s) assignée(s)
                        </Text>
                    </View>
                    <TouchableOpacity
                        style={[styles.profileButton, { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border }]}
                        onPress={() => navigation.navigate('Settings', { user })}
                    >
                        <Ionicons name="settings-outline" size={24} color={colors.text} />
                    </TouchableOpacity>
                </View>

                <View style={styles.statsContainer}>
                    <View style={[styles.statCard, { backgroundColor: colors.background }]}>
                        <MaterialIcons name="pending-actions" size={24} color={colors.warning} />
                        <Text style={[styles.statValue, { color: colors.text }]}>{pending}</Text>
                        <Text style={[styles.statLabel, { color: colors.textSecondary }]}>En attente</Text>
                    </View>
                    <View style={[styles.statCard, { backgroundColor: colors.background }]}>
                        <MaterialIcons name="local-shipping" size={24} color={colors.info} />
                        <Text style={[styles.statValue, { color: colors.text }]}>{inProgress}</Text>
                        <Text style={[styles.statLabel, { color: colors.textSecondary }]}>En cours</Text>
                    </View>
                    <View style={[styles.statCard, { backgroundColor: colors.background }]}>
                        <MaterialIcons name="check-circle" size={24} color={colors.success} />
                        <Text style={[styles.statValue, { color: colors.text }]}>{completed}</Text>
                        <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Livrées</Text>
                    </View>
                </View>
            </View>

            <FlatList
                data={deliveries}
                renderItem={renderItem}
                keyExtractor={(item: any) => item.id.toString()}
                contentContainerStyle={[styles.listContent, { paddingBottom: insets.bottom + 20 }]}
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={onRefresh}
                        tintColor={colors.primary}
                        colors={[colors.primary]}
                    />
                }
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <MaterialIcons name="inbox" size={64} color={colors.textSecondary} />
                        <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                            Aucune livraison pour le moment
                        </Text>
                    </View>
                }
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    headerContainer: {
        paddingHorizontal: 20,
        paddingBottom: 20,
        borderBottomLeftRadius: 24,
        borderBottomRightRadius: 24,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
        elevation: 5,
        marginBottom: 10,
    },
    headerTop: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 24,
    },
    greeting: {
        fontSize: 24,
        fontWeight: 'bold',
    },
    subtitle: {
        fontSize: 14,
        marginTop: 4,
    },
    profileButton: {
        width: 48,
        height: 48,
        borderRadius: 24,
        alignItems: 'center',
        justifyContent: 'center',
    },
    avatarText: {
        fontSize: 20,
        fontWeight: 'bold',
    },
    statsContainer: {
        flexDirection: 'row',
        gap: 12,
    },
    statCard: {
        flex: 1,
        padding: 12,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
    },
    statValue: {
        fontSize: 20,
        fontWeight: 'bold',
        marginTop: 8,
    },
    statLabel: {
        fontSize: 12,
        marginTop: 2,
    },
    listContent: {
        padding: 20,
    },
    card: {
        borderRadius: 16,
        padding: 16,
        marginBottom: 16,
        borderWidth: 1,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 12,
    },
    orderId: {
        fontSize: 14,
        fontWeight: '600',
        marginBottom: 4,
    },
    customerName: {
        fontSize: 18,
        fontWeight: 'bold',
    },
    statusBadge: {
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 8,
    },
    statusText: {
        fontSize: 12,
        fontWeight: '600',
    },
    divider: {
        height: 1,
        backgroundColor: 'rgba(0,0,0,0.05)',
        marginVertical: 12,
    },
    addressContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 16,
    },
    iconBox: {
        width: 32,
        height: 32,
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 12,
    },
    addressText: {
        flex: 1,
        fontSize: 14,
        lineHeight: 20,
    },
    actionRow: {
        flexDirection: 'row',
        gap: 12,
    },
    actionButton: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 10,
        borderRadius: 10,
        gap: 8,
    },
    actionButtonText: {
        fontSize: 13,
        fontWeight: '600',
    },
    emptyContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingTop: 60,
    },
    emptyText: {
        fontSize: 16,
        marginTop: 16,
    },
});
