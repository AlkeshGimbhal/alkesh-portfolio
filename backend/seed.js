import 'dotenv/config';
import mongoose from 'mongoose';
const projectSchema=new mongoose.Schema({title:String,category:String,description:String,image:String,github:String,live:String,technologies:[String],featured:Boolean,order:Number},{timestamps:true});
const Project=mongoose.model('Project',projectSchema);
const projects=[
{title:'Expense Tracker Pro',category:'FULL STACK',description:'A practical expense management application for tracking transactions, spending and financial data.',technologies:['JavaScript','Node.js','MySQL'],github:'#',live:'#',featured:true,order:1},
{title:'Local Store Marketplace',category:'WEB APPLICATION',description:'A platform concept for discovering local shops, product availability, offers, ratings and orders.',technologies:['HTML','CSS','JavaScript','Node.js'],github:'#',live:'#',featured:true,order:2},
{title:'Jarvis Assistant',category:'PYTHON / AI',description:'A voice-driven Python assistant for useful desktop commands and automation.',technologies:['Python','Speech Recognition','Automation'],github:'#',live:'#',featured:true,order:3},
{title:'Student Analytics',category:'DATA SCIENCE',description:'A data analysis project using Python libraries to explore student performance.',technologies:['Python','Pandas','NumPy','Matplotlib'],github:'#',live:'#',featured:true,order:4}
];
await mongoose.connect(process.env.MONGODB_URI);
await Project.deleteMany({});
await Project.insertMany(projects);
console.log(`Seeded ${projects.length} projects.`);
await mongoose.disconnect();
