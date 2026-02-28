import { Injectable, inject } from '@angular/core';
import {
    Firestore,
    collection,
    doc,
    updateDoc,
    deleteDoc,
    query,
    where,
    orderBy,
    onSnapshot
} from '@angular/fire/firestore';
import { User } from '../models';
import { Observable } from 'rxjs';

@Injectable({
    providedIn: 'root'
})
export class UserService {
    private firestore = inject(Firestore);

    getUsers(): Observable<User[]> {
        return new Observable<User[]>(subscriber => {
            try {
                const col = collection(this.firestore, 'users');
                const q = query(col, orderBy('createdAt', 'desc'));
                const unsub = onSnapshot(q,
                    snap => {
                        const users = snap.docs.map(doc => ({
                            uid: doc.id,
                            ...doc.data()
                        } as User));
                        subscriber.next(users);
                    },
                    err => {
                        console.error('User fetch error:', err);
                        subscriber.error(err);
                    }
                );
                return () => unsub();
            } catch (e) {
                console.error('Error in getUsers setup:', e);
                subscriber.error(e);
                return () => { };
            }
        });
    }

    updateUser(uid: string, data: Partial<User>) {
        const userDoc = doc(this.firestore, 'users', uid);
        return updateDoc(userDoc, data);
    }

    deleteUser(uid: string) {
        const userDoc = doc(this.firestore, 'users', uid);
        return deleteDoc(userDoc);
    }
}
