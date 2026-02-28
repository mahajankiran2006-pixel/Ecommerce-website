import { Injectable } from '@angular/core';
import { onAuthStateChanged, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, updateProfile, User } from 'firebase/auth';
import { db, auth } from '../app.config';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { BehaviorSubject, Observable, from, of } from 'rxjs';
import { switchMap, tap } from 'rxjs/operators';

@Injectable({
    providedIn: 'root'
})
export class AuthService {
    private auth = auth;
    private firestore = db;

    user$ = new Observable<User | null>(subscriber => {
        return onAuthStateChanged(this.auth, user => subscriber.next(user));
    });
    private userDataSubject = new BehaviorSubject<any>(null);
    userData$ = this.userDataSubject.asObservable();

    constructor() {
        this.user$.subscribe(user => {
            if (user) {
                this.fetchUserData(user.uid);
            } else {
                this.userDataSubject.next(null);
            }
        });
    }

    async fetchUserData(uid: string) {
        const userDoc = await getDoc(doc(this.firestore, `users/${uid}`));
        if (userDoc.exists()) {
            this.userDataSubject.next(userDoc.data());
        }
    }

    register(email: string, password: string, name: string, mobile: string) {
        return from(createUserWithEmailAndPassword(this.auth, email, password)).pipe(
            switchMap(async (result) => {
                await updateProfile(result.user, { displayName: name });
                const userData = {
                    uid: result.user.uid,
                    email,
                    name,
                    mobile,
                    role: 'user',
                    createdAt: new Date()
                };
                await setDoc(doc(this.firestore, `users/${result.user.uid}`), userData);
                this.userDataSubject.next(userData);
                return result;
            })
        );
    }

    login(email: string, password: string) {
        return from(signInWithEmailAndPassword(this.auth, email, password));
    }

    logout() {
        return from(signOut(this.auth));
    }

    isLoggedIn(): Observable<boolean> {
        return this.user$.pipe(
            switchMap(user => of(!!user))
        );
    }
}
