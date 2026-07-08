const name:string = "Anvitha";
const age:number = 22;
const isAdmin:boolean = true;
console.log(`${name} of age ${age} is Admin : ${isAdmin}`);
//console.log(age);
const num:number[] = [12,23,34];
console.log(`Array of numbers are : ${num}`);

//object
let user:{
    name:string,
    email:string,
    id:number
}
user = {
    name:"Rama",
    email:"rama@gmail.com",
    id:2345
}
console.log(user);
//function 
function add(a:number , b:number):number{
    return a+b;
}
console.log(`Addition of numbers  is :${add(4,5)}`);
//interface
interface Employee{
    name:string,
    id:number
}
const employee:Employee={
    name:"John",
    id:1234
}
console.log(employee);
console.log(employee.id);
//console.log(employee.email);
//classes
class User{
    name:string;
    email:string;
    id:number;
    constructor(name:string, email:string, id:number){
        this.name = name;
        this.email = email;
        this.id = id;
    }
}
const user1 = new User("Rama","rama@gmail.com",2345);
console.log(user1);

//function flip coin
function flipCoin(){
    console.log(Math.random());
    return Math.random() < 0.5;
}
console.log(flipCoin());

function greet(person:string,day:string,date:Date){
    console.log(`Hello ${person}, today is ${day}, ${date.toDateString()} `);
}
greet("asdf","Monday",new Date());

/*TypeScript Code
      ↓
Type Checking
      ↓
Remove Types
      ↓
Generate JavaScript
      ↓
Run in Browser/Node*/