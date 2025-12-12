const repl =require("repl");
const fetch= require("node-fetch").default;

console.log("Welcome to Pokedex CLI");

const commands={
    help:{
        command:"help",
        description:"List help for all the commands.",
        cb: helpCmd,
    },
    exit:{
        command:"exit",
        description:"Exit the command line interface.",
        cb: exitCmd,
    },
    map:{
        command:"map",
        description:"List the locations, To go to previous map add -p flag.",
        cb: mapCmd,
    },
    pokemon:{
        command:"pokemon",
        description:"Get information about Pokemon",
        cb: pokemonCmd,
    }
};

const currentPage={
    next:"https://pokeapi.co/api/v2/location/",
    prev:null,
}

async function getLocationData(url) {
    const response = await fetch(url);
    const locationResults = await response.json();
    currentPage.next = locationResults.next;
    currentPage.prev = locationResults.previous;
    return locationResults;
}


async function mapCmd(arg){
    let url=currentPage.next;

    if(arg && arg.length>0 && arg[0]==="-p"){
        if(currentPage.prev) url=currentPage.prev;
        else{
            console.log("Previous Map do not exist.");
            return;
        }
    }

     const locationData =await getLocationData(url);
     locationData.results.forEach((locationInfo)=>{
        console.log(`--> ${locationInfo.name}`);
     });
}

function exitCmd(){
    console.log("Goodbye!!");
    process.exit(0); //Kills the code.
}
function helpCmd(){
    let helpString=`Welcome to pokedex, We have following commands`;
    let index =1;
    for(const cmd in commands){
        helpString+= `\n ${index}. ${commands[cmd].command} \t ${commands[cmd].description}`;
        index++;
    }
    console.log(helpString);
};

async function pokemonCmd(args){
    if(!args || args.length===0){
        console.log("Please enter a pokemon name.");
        return;
    }
    const name= args[0].toLowerCase();
    const url= `https://pokeapi.co/api/v2/pokemon/${name}`;

    try{
        const response= await fetch(url);
        if(!response.ok){
            console.log(`Pokemon "${name}" not found.`);
            return;
        }

        const data =await response.json();

        console.log(`\n== Pokemon Info : ${data.name.toUpperCase()}===`);
        console.log(`ID: ${data.id}`);
        console.log(`Height: ${data.height}`);
        console.log(`Weight: ${data.weight}`);

        const types =data.types.map(t=>t.type.name).join(",");
        console.log(`Types: ${types}`);

        const abilities =data.abilities.map(a=>a.ability.name).join(",");
        console.log(`Abilities: ${abilities}`);
        console.log("==========================\n");
    } catch(err){
        console.log("Error fetching Pokemon Data:",err.message);
    }

}

const cliTool=repl.start({
    prompt:"Pokedex >",
    eval: async(cmd, context, file, callback)=>{
        try{
            const input= cmd.trim().toLowerCase(); //User Input.

            const [command, ...args]=input.split(" ");

            if(commands[command]) await commands[command].cb(args);
            else
                console.log(
                 `Invalid Command "${input}", Please refer help for more details`
            );
            callback(null);
        }catch(e){
            callback(e); //handle error;              
        }
    },
});

cliTool.on("reset", () => {});

/*
 * 1. Create Pokedex Folder
 * 2. Create Index.js
 * 3. NPM init -y
 * 4. Add repl code in index.js
 * 5. Add Help and exit command
 * 6. Install node-fetch (npm i node-fetch)
 * 7. Create map command
 */