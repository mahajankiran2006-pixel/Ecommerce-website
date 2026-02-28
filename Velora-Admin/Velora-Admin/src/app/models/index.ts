export interface User {
    uid: string;
    name: string;
    email: string;
    mobile: string;
    role: 'user' | 'admin';
    createdAt: any;
}

export interface Product {
    id?: string;
    name: string;
    price: number;
    size: string[];
    images: string[];
    colors: string[];
    category?: string;
}

export interface OrderItem {
    productId: string;
    name: string;
    price: number;
    quantity: number;
    image: string;
}

export interface Order {
    id?: string;
    userId: string;
    userEmail: string;
    orderDate: any;
    status: string;
    totalAmount: number;
    items: OrderItem[];
}
