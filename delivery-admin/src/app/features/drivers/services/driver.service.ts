import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Driver } from '../models/driver.model';

@Injectable({
    providedIn: 'root'
})
export class DriverService {
    private apiUrl = 'http://127.0.0.1:8000/api/drivers';

    constructor(private http: HttpClient) { }

    getDrivers(): Observable<Driver[]> {
        return this.http.get<Driver[]>(this.apiUrl);
    }

    getDriver(id: number): Observable<Driver> {
        return this.http.get<Driver>(`${this.apiUrl}/${id}`);
    }

    createDriver(driver: Partial<Driver>): Observable<Driver> {
        return this.http.post<Driver>(this.apiUrl, driver);
    }

    updateDriver(id: number, driver: Partial<Driver>): Observable<Driver> {
        return this.http.put<Driver>(`${this.apiUrl}/${id}`, driver);
    }

    deleteDriver(id: number): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/${id}`);
    }

    getLatestPositions(): Observable<any[]> {
        return this.http.get<any[]>(`${this.apiUrl.replace('/drivers', '/positions/latest')}`);
    }
}
