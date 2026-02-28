import { Injectable, inject } from '@angular/core';
import {
    Firestore,
    collection,
    doc,
    addDoc,
    updateDoc,
    deleteDoc,
    onSnapshot,
    query,
    orderBy
} from '@angular/fire/firestore';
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
    private firestore = inject(Firestore);

    getCategories(): Observable<Category[]> {
        return new Observable<Category[]>(subscriber => {
            const col = collection(this.firestore, 'categories');
            const q = query(col, orderBy('name'));
            const unsub = onSnapshot(q,
                snap => {
                    const categories = snap.docs.map(doc => ({
                        id: doc.id,
                        ...doc.data()
                    } as Category));
                    subscriber.next(categories);
                },
                err => subscriber.error(err)
            );
            return () => unsub();
        });
    }

    addCategory(category: Category) {
        const col = collection(this.firestore, 'categories');
        return addDoc(col, category);
    }

    updateCategory(id: string, category: Partial<Category>) {
        const categoryDoc = doc(this.firestore, 'categories', id);
        return updateDoc(categoryDoc, category);
    }

    deleteCategory(id: string) {
        const categoryDoc = doc(this.firestore, 'categories', id);
        return deleteDoc(categoryDoc);
    }
}
