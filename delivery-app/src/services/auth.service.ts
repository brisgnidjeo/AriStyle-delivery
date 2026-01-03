import api from './api';

export const AuthService = {
    login: async (email: string, password: string) => {
        // Current backend doesn't have a specific 'login' endpoint for drivers in the Controller yet,
        // we might need to add one or use a simple check for now.
        // Assuming a standard Sanctum login or a custom driver login.
        // For MVP/Demo, we might check against the 'drivers' list or a real auth endpoint.

        // TODO: Implement real auth endpoint in Laravel
        // return api.post('/login', { email, password });

        // MOCK LOGIN for Demo purposes until Backend Auth is full ready
        // We fetch all drivers and find the one matching email (insecure but works for demo)
        const response = await api.get('/drivers');
        const drivers = response.data;
        const driver = drivers.find((d: any) => d.email === email);

        if (driver) {
            return {
                token: 'mock-token-123',
                user: driver
            };
        } else {
            throw new Error('Identifiants invalides');
        }
    },

    logout: async () => {
        // return api.post('/logout');
        return Promise.resolve();
    }
};
