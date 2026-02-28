import { Injectable, inject } from '@angular/core';
import {
    Firestore,
    collection,
    doc,
    addDoc,
    updateDoc,
    deleteDoc,
    onSnapshot
} from '@angular/fire/firestore';
import { Product } from '../models';
import { Observable } from 'rxjs';

@Injectable({
    providedIn: 'root'
})
export class ProductService {
    private firestore = inject(Firestore);

    getProducts(): Observable<Product[]> {
        return new Observable<Product[]>(subscriber => {
            const col = collection(this.firestore, 'products');
            const unsub = onSnapshot(col,
                snap => {
                    const products = snap.docs.map(doc => ({
                        id: doc.id,
                        ...doc.data()
                    } as Product));
                    subscriber.next(products);
                },
                err => {
                    console.error('Snapshot error:', err);
                    subscriber.error(err);
                }
            );
            return () => unsub();
        });
    }

    addProduct(product: Product) {
        const col = collection(this.firestore, 'products');
        return addDoc(col, product);
    }

    updateProduct(id: string, product: Partial<Product>) {
        const productDoc = doc(this.firestore, 'products', id);
        return updateDoc(productDoc, product);
    }

    deleteProduct(id: string) {
        const productDoc = doc(this.firestore, 'products', id);
        return deleteDoc(productDoc);
    }
}
