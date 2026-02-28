import { Injectable, inject } from '@angular/core';
import {
    Firestore,
    collection,
    query,
    orderBy,
    onSnapshot,
    updateDoc,
    doc
} from '@angular/fire/firestore';
import { Order } from '../models';
import { Observable } from 'rxjs';

@Injectable({
    providedIn: 'root'
})
export class OrderService {
    private firestore = inject(Firestore);

    getOrders(): Observable<Order[]> {
        return new Observable<Order[]>(subscriber => {
            const col = collection(this.firestore, 'orders');
            const q = query(col, orderBy('orderDate', 'desc'));
            const unsub = onSnapshot(q,
                ordersSnap => {
                    const orders = ordersSnap.docs.map(d => ({ id: d.id, ...d.data() } as Order));
                    subscriber.next(orders);
                },
                err => subscriber.error(err)
            );
            return () => unsub();
        });
    }

    async updateOrderStatus(orderId: string, status: string) {
        const orderRef = doc(this.firestore, 'orders', orderId);
        return updateDoc(orderRef, {
            status: status,
            confirmedAt: new Date()
        });
    }
}
