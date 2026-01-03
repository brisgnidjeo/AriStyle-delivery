import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Delivery } from '../models/delivery.model';

@Injectable({
    providedIn: 'root'
})
export class DeliveryService {
    private apiUrl = 'http://localhost:8000/api/deliveries';

    constructor(private http: HttpClient) { }

    getDeliveries(): Observable<Delivery[]> {
        return this.http.get<Delivery[]>(this.apiUrl);
    }

    getDeliveryById(id: number): Observable<Delivery> {
        return this.http.get<Delivery>(`${this.apiUrl}/${id}`);
    }

    createDelivery(delivery: Partial<Delivery>): Observable<Delivery> {
        return this.http.post<Delivery>(this.apiUrl, delivery);
    }

    updateDelivery(id: number, delivery: Partial<Delivery>): Observable<Delivery> {
        return this.http.put<Delivery>(`${this.apiUrl}/${id}`, delivery);
    }

    assignDriver(deliveryId: number, driverId: number): Observable<any> {
        return this.http.put<any>(`${this.apiUrl}/${deliveryId}`, { driver_id: driverId, status: 'assigned' });
    }

    updateStatus(deliveryId: number, status: string): Observable<Delivery> {
        return this.http.put<Delivery>(`${this.apiUrl}/${deliveryId}`, { status });
    }

    deleteDelivery(id: number): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/${id}`);
    }

    getStats(): Observable<any> {
        return this.http.get<any>(`${this.apiUrl.replace('/deliveries', '/stats')}`);
    }
}
