import { Injectable, inject } from '@angular/core';
import { db } from '../app.config';
import { doc, setDoc, getDoc, updateDoc, arrayUnion, onSnapshot } from 'firebase/firestore';
import { AuthService } from './auth.service';
import { BehaviorSubject, firstValueFrom } from 'rxjs';

export interface CartItem {
    productId: string;
    name: string;
    price: number;
    quantity: number;
    image: string;
    size?: string;
    color?: string;
}

@Injectable({
    providedIn: 'root'
})
export class CartService {
    private firestore = db;
    private authService = inject(AuthService);

    private cartItemsSubject = new BehaviorSubject<CartItem[]>([]);
    cartItems$ = this.cartItemsSubject.asObservable();

    constructor() {
        this.authService.user$.subscribe(user => {
            if (user) {
                this.loadCart(user.uid);
            } else {
                this.cartItemsSubject.next([]);
            }
        });
    }

    private async loadCart(uid: string) {
        const cartDocRef = doc(this.firestore, `carts/${uid}`);
        onSnapshot(cartDocRef, (docSnap) => {
            if (docSnap.exists()) {
                this.cartItemsSubject.next(docSnap.data()['items'] || []);
            } else {
                this.cartItemsSubject.next([]);
            }
        });
    }

    async addToCart(item: CartItem) {
        const user = await firstValueFrom(this.authService.user$);
        if (!user) throw new Error('User not logged in');

        const cartDocRef = doc(this.firestore, `carts/${user.uid}`);
        const cartSnap = await getDoc(cartDocRef);

        if (cartSnap.exists()) {
            const items = cartSnap.data()['items'] as CartItem[];
            const existingItemIndex = items.findIndex(i => i.productId === item.productId && i.size === item.size && i.color === item.color);

            if (existingItemIndex > -1) {
                items[existingItemIndex].quantity += item.quantity;
            } else {
                items.push(item);
            }
            await updateDoc(cartDocRef, { items });
        } else {
            await setDoc(cartDocRef, { items: [item] });
        }
    }

    async updateQuantity(productId: string, quantity: number) {
        const user = await firstValueFrom(this.authService.user$);
        if (!user) return;

        const cartDocRef = doc(this.firestore, `carts/${user.uid}`);
        const cartSnap = await getDoc(cartDocRef);
        if (cartSnap.exists()) {
            const items = cartSnap.data()['items'] as CartItem[];
            const item = items.find(i => i.productId === productId);
            if (item) {
                item.quantity = quantity;
                if (item.quantity <= 0) {
                    const newItems = items.filter(i => i.productId !== productId);
                    await updateDoc(cartDocRef, { items: newItems });
                } else {
                    await updateDoc(cartDocRef, { items });
                }
            }
        }
    }

    async removeFromCart(productId: string) {
        const user = await firstValueFrom(this.authService.user$);
        if (!user) return;

        const cartDocRef = doc(this.firestore, `carts/${user.uid}`);
        const cartSnap = await getDoc(cartDocRef);
        if (cartSnap.exists()) {
            const items = cartSnap.data()['items'] as CartItem[];
            const newItems = items.filter(i => i.productId !== productId);
            await updateDoc(cartDocRef, { items: newItems });
        }
    }

    async clearCart() {
        const user = await firstValueFrom(this.authService.user$);
        if (!user) return;
        const cartDocRef = doc(this.firestore, `carts/${user.uid}`);
        await setDoc(cartDocRef, { items: [] });
    }
}
