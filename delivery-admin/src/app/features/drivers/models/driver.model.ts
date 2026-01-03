export interface Driver {
    id: number;
    first_name: string;
    last_name: string;
    email: string;
    phone: string;
    status: 'active' | 'inactive' | 'busy';
    avatar?: string;
    current_lat?: number;
    current_lng?: number;
    deliveries_completed: number;
    rating: number;
    created_at?: string;
    deleted_at?: string | null;
}
