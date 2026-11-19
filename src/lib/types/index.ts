export type Credentials = {
    email: string;
    password: string;
};

export type Topping = {
    _id: string;
    name: string;
    price: number;
    image: string;
    isAvailable: boolean;
}

export type Tenant = {
    id: string;
    name: string;
    address: string;
};


export interface PriceConfiguration {
    [key: string]: {
        priceType: 'base' | 'additional';
        availableOptions: string[];
    };
}

export interface ProductPriceConfiguration {
    [key: string]: {
        priceType: 'base' | 'additional';
        availableOptions: Record<string, number>;
    };
}

export interface Attribute {
    name: string;
    widgetType: 'switch' | 'radio';
    defaultValue: string;
    availableOptions: string[];
}


export interface Category {
    _id: string;
    name: string;
    priceConfiguration: PriceConfiguration;
    attributes: Attribute[];
}

export type Product = {
    _id: string;
    name: string;
    description: string;
    category: Category;
    priceConfiguration: ProductPriceConfiguration;
    attributes: [];
    categoryId: string;
    image: string;
    isPublish: boolean;
    tenantId: string;
}
