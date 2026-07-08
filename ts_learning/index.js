"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const name = "Anvitha";
const age = 22;
const isAdmin = true;
console.log(`${name} of age ${age} is Admin : ${isAdmin}`);
//console.log(age);
const num = [12, 23, 34];
console.log(`Array of numbers are : ${num}`);
//object
let user;
user = {
    name: "Rama",
    email: "rama@gmail.com",
    id: 2345
};
console.log(user);
//function 
function add(a, b) {
    return a + b;
}
console.log(`Addition of numbers  is :${add(4, 5)}`);
const employee = {
    name: "John",
    id: 1234
};
console.log(employee);
//classes
class User {
    name;
    email;
    id;
    constructor(name, email, id) {
        this.name = name;
        this.email = email;
        this.id = id;
    }
}
const user1 = new User("Rama", "rama@gmail.com", 2345);
console.log(user1);
//# sourceMappingURL=index.js.map