"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importDefault(require("mongoose"));
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const connect_1 = require("../database/connect");
const User_1 = require("../models/User");
async function createSuperAdmin() {
    console.log('Creating super admin...');
    const hashedPassword = await bcryptjs_1.default.hash('12345678', 10);
    const superAdmin = await User_1.User.create({
        name: 'Super Admin',
        email: 'admin@gmail.com',
        phone: '0780000000',
        password: hashedPassword,
        role: 'super_admin'
    });
    console.log('Super admin created successfully!');
    console.log('Email: admin@gmail.com');
    console.log('Password: 12345678');
    return superAdmin;
}
async function main() {
    try {
        await (0, connect_1.connectDatabase)();
        await createSuperAdmin();
    }
    catch (error) {
        console.error('Error creating super admin:', error);
    }
    finally {
        await mongoose_1.default.disconnect();
    }
}
main();
