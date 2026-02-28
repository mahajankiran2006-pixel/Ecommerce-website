import { Injectable, inject } from '@angular/core';
import { db } from '../app.config';
import { doc, setDoc, getDoc, updateDoc, onSnapshot } from 'firebase/firestore';
import { AuthService } from './auth.service';
import { BehaviorSubject, firstValueFrom } from 'rxjs';

@Injectable({
    providedIn: 'root'
})
export class WishlistService {
    private firestore = db;
    private authService = inject(AuthService);

    private wishlistItemsSubject = new BehaviorSubject<string[]>([]);
    wishlistItems$ = this.wishlistItemsSubject.asObservable();

    constructor() {
        this.authService.user$.subscribe(user => {
            if (user) {
                this.loadWishlist(user.uid);
            } else {
                this.wishlistItemsSubject.next([]);
            }
        });
    }

    private async loadWishlist(uid: string) {
        const docRef = doc(this.firestore, `wishlist/${uid}`);
        onSnapshot(docRef, (docSnap) => {
            if (docSnap.exists()) {
                this.wishlistItemsSubject.next(docSnap.data()['productIds'] || []);
            } else {
                this.wishlistItemsSubject.next([]);
            }
        });
    }

    async toggleWishlist(productId: string) {
        const user = await firstValueFrom(this.authService.user$);
        if (!user) throw new Error('User not logged in');

        const docRef = doc(this.firestore, `wishlist/${user.uid}`);
        const snap = await getDoc(docRef);

        let productIds = [];
        if (snap.exists()) {
            productIds = snap.data()['productIds'] || [];
        }

        if (productIds.includes(productId)) {
            productIds = productIds.filter((id: string) => id !== productId);
        } else {
            productIds.push(productId);
        }

        await setDoc(docRef, { productIds });
    }

    isInWishlist(productId: string): boolean {
        return this.wishlistItemsSubject.value.includes(productId);
    }
}
