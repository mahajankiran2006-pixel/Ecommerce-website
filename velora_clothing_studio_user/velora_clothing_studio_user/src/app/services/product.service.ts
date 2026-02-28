import { Injectable } from '@angular/core';
import { db } from '../app.config';
import { collection, query, where, orderBy, doc, onSnapshot, getDoc } from 'firebase/firestore';
import { Observable, from, map } from 'rxjs';

export interface Product {
    id?: string;
    name: string;
    price: number;
    size: string[] | string;
    images: string[]; // Base64 images
    colors: string[]; // Hex color strings
    category?: string;
    description?: string;
}

@Injectable({
    providedIn: 'root'
})
export class ProductService {
    private firestore = db;

    getProducts(): Observable<Product[]> {
        const coll = collection(this.firestore, 'products');
        return new Observable<Product[]>(subscriber => {
            return onSnapshot(query(coll), snap => {
                const products = snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product));
                subscriber.next(products);
            }, err => subscriber.error(err));
        });
    }

    getProductById(id: string): Observable<Product> {
        const productDoc = doc(this.firestore, `products/${id}`);
        return from(getDoc(productDoc)).pipe(
            map(snap => ({ id: snap.id, ...snap.data() } as Product))
        );
    }
}
