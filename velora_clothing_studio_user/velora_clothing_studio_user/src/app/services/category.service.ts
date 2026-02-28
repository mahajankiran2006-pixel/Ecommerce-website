import { Injectable, inject } from '@angular/core';
import { db } from '../app.config';
import { collection, query, where, onSnapshot, doc, getDoc } from 'firebase/firestore';
import { Observable } from 'rxjs';

export interface Category {
    id?: string;
    name: string;
    slug: string;
    isActive: boolean;
}

@Injectable({
    providedIn: 'root'
})
export class CategoryService {
    private firestore = db;

    getCategories(): Observable<Category[]> {
        const coll = collection(this.firestore, 'categories');
        const q = query(coll, where('isActive', '==', true));
        return new Observable<Category[]>(subscriber => {
            return onSnapshot(q, snap => {
                const categories = snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Category));
                // Sort client-side to avoid Firestore composite index requirement
                categories.sort((a, b) => a.name.localeCompare(b.name));
                subscriber.next(categories);
            }, err => subscriber.error(err));
        });
    }
}
