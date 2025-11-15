import { ObjectId } from "mongodb";

export type Comic = {
    _id?: ObjectId;
    title: string;
    author: string;
    year: number;
    publisher?: string;
    userId: string;
};
