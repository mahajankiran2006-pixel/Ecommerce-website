import { Injectable, inject } from '@angular/core';
import { db } from '../app.config';
import { collection, addDoc, query, where, orderBy, onSnapshot } from 'firebase/firestore';
import { AuthService } from './auth.service';
import { Observable, switchMap, of } from 'rxjs';

export interface Order {
    id?: string;
    userEmail: string;
    userId: string;
    items: any[];
    totalAmount: number;
    orderDate: any;
    status: string;
}

@Injectable({
    providedIn: 'root'
})
export class OrderService {
    private firestore = db;
    private authService = inject(AuthService);

    placeOrder(order: any) {
        const ordersCollection = collection(this.firestore, 'orders');
        return addDoc(ordersCollection, {
            ...order,
            orderDate: new Date(),
            status: 'pending'
        });
    }

    getOrders(): Observable<Order[]> {
        return this.authService.user$.pipe(
            switchMap(user => {
                if (!user) return of([]);
                const ordersCollection = collection(this.firestore, 'orders');
                // Removed orderBy here to bypass indexing requirement
                const q = query(
                    ordersCollection,
                    where('userId', '==', user.uid)
                );
                return new Observable<Order[]>(subscriber => {
                    return onSnapshot(q, snap => {
                        const orders = snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Order));
                        // Sort client-side instead
                        orders.sort((a, b) => {
                            const dateA = a.orderDate?.toDate?.() || new Date(a.orderDate);
                            const dateB = b.orderDate?.toDate?.() || new Date(b.orderDate);
                            return dateB - dateA;
                        });
                        subscriber.next(orders);
                    }, err => subscriber.error(err));
                });
            })
        );
    }
}
