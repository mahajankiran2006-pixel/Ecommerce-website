import { Injectable } from '@angular/core';
import { db } from '../app.config';
import { collection, addDoc } from 'firebase/firestore';

@Injectable({
    providedIn: 'root'
})
export class SeedService {
    private firestore = db;

    async seedProducts() {
        const products = [
            {
                name: 'Classic White Tee',
                price: 25.99,
                size: ['S', 'M', 'L', 'XL'],
                colors: ['#FFFFFF', '#F0F0F0'],
                images: ['https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500'],
                category: 'T-Shirts'
            },
            {
                name: 'Black Denim Jacket',
                price: 89.99,
                size: ['M', 'L'],
                colors: ['#000000', '#1A1A1A'],
                images: ['https://images.unsplash.com/photo-1551028719-00167b16eac5?w=500'],
                category: 'Outerwear'
            },
            {
                name: 'Summer Floral Dress',
                price: 55.00,
                size: ['S', 'M'],
                colors: ['#FFC0CB', '#FFB6C1'],
                images: ['https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=500'],
                category: 'Dresses'
            },
            {
                name: 'Navy Chinos',
                price: 45.00,
                size: ['30', '32', '34'],
                colors: ['#000080'],
                images: ['https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=500'],
                category: 'Pants'
            }
        ];

        const productsCollection = collection(this.firestore, 'products');
        for (const p of products) {
            await addDoc(productsCollection, p);
        }
    }
}
