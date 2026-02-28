import { Injectable } from '@angular/core';
import { db } from '../app.config';
import { collection, addDoc, query, where, orderBy, onSnapshot } from 'firebase/firestore';
import { Observable } from 'rxjs';

export interface Feedback {
    id?: string;
    productId: string;
    userName: string;
    userEmail: string;
    rating: number;
    comment: string;
    date: any;
}

@Injectable({
    providedIn: 'root'
})
export class FeedbackService {
    private firestore = db;

    addFeedback(feedback: Feedback) {
        const feedbackCollection = collection(this.firestore, 'feedbacks');
        return addDoc(feedbackCollection, {
            ...feedback,
            date: new Date()
        });
    }

    getProductFeedback(productId: string): Observable<Feedback[]> {
        const feedbackCollection = collection(this.firestore, 'feedbacks');
        // Removed orderBy here to bypass indexing requirement
        const q = query(
            feedbackCollection,
            where('productId', '==', productId)
        );
        return new Observable<Feedback[]>(subscriber => {
            return onSnapshot(q, snap => {
                const feedback = snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Feedback));
                // Sort client-side instead
                feedback.sort((a, b) => {
                    const dateA = a.date?.toDate?.() || new Date(a.date);
                    const dateB = b.date?.toDate?.() || new Date(b.date);
                    return dateB - dateA;
                });
                subscriber.next(feedback);
            }, err => subscriber.error(err));
        });
    }
}
