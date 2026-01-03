export interface Delivery {
    id: number;
    customer_name: string;
    address: string;
    lat?: number;
    lng?: number;
    status: 'pending' | 'assigned' | 'picked_up' | 'delivered' | 'cancelled';
    driver_id?: number;
    driver?: {
        id: number;
        first_name: string;
        last_name: string;
        email: string;
    };
    created_at?: string;
    updated_at?: string;
}
