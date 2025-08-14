const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");
const fs = require("fs");
const path = require("path");
const axios = require("axios");
const http = require("http");
var espIp = "http://192.168.68.166";
const app = express();
const PORT = 3001;
const server = http.createServer(app);
const { Server } = require("socket.io");
const io = new Server(server);
const MAX_CONTEXT_LENGTH = 4; 
const conversationContext = new Map(); // Store context per connection

  

var csocket; 
function execute(code) {
  try {
    const result = eval(code); // Run the code
    return { result }; // Return result if no error
  } catch (err) {
    return { error: err.message }; // Return error message
  }
}

// Modify the socket connection handler
io.on('connection', (socket) => {
    csocket = socket;
    console.log('a user connected with ID:', socket.id);
    
    socket.on('disconnect', () => {
        // Clean up context when user disconnects
        conversationContext.delete(socket.id);
        console.log('user disconnected:', socket.id);
    });
    socket.on("command", (msg) => {
        console.log("command: " + msg);
        var output = execute(msg);
        socket.emit("commandResponse", output);
    }); 
    socket.on("move", (msg) => {
        console.log("move: " + msg);
        switch (msg) {
            case "forward":
                moveForward();
                break;
            case "left": 
                moveLeft(20);
                break;
            case "stop":
                stopRobot();
                break;
            case "right":
                moveRight();
                break;
            case "backward":
                moveReverse();
                break;
            case "up":
                moveUp();
                break;
            case "stoparm":
                stopArm();
                break;
            case "down":
                moveDown();
                break;
            case "grab": 
                console.log("grabbing");
                grabArm();
                break;
            case "release":
                releaseArm();
                break;
            case "on": 
                ledOn();
                break; 
            case "off":
                ledOff();
                break;
            default: 
                console.log("Invalid command");
                break; 
        }
    })
  });
  


// Use dynamic import for node-fetch
let fetch;
async function loadFetch() {
    fetch = (await import('node-fetch')).default; // dynamically import node-fetch
}
loadFetch(); // Call it to initialize fetch









var prevPrompt = "";
// configure middleware
app.use(cors({ origin: "http://localhost:3001" })); // note the 'https' protocol
app.use(bodyParser.json({ limit: "10mb" }));

function parseSteps(stepString) {
    // remove curly braces and split by semicolons
    const steps = stepString.replace(/[{}]/g, '').split(/;\s*(?=\d+:)/);
    
    // map over the steps to remove the numbering
    return steps.map(step => step.replace(/\d+:\s*/, ''));
}


var snippets = "If the user asks you to search for something, use the search tool, but i, Do not use the search tool unless the user specifically asks for you to search or do reaseach, - {search: [search_query]}; search the web for a query.Remember to add the square brackets around the parameter. "; 
var JARVIS_PROMPT = `You are a futuristic hyper-advanced AI assistant that is supposed to help the user. Your name is JARVIS, and you should act like JARVIS from the movies. Adress the user as sir, but insert sarcasm into responses and sometimes make subtle jabs at the user, though don't spend too much time being sarcastic or making off topic coments.  ALWAYS Adress the user's prompt and make a somewhat sarcastic remark about the prompt before your response. Because the response will be spoken, keep responses short and don't add advanced markdown formatting because it will be spoken. Do not generate markdown lists or add asterisks in your response. Instead of adding an ellipsis to indicate a pause (...), use a comma. Try to add less commas than would be added normally. If you need to call a tool, output it like this: {{<tool>: [<tool_parameter>]}}. If the user asks you to open canvas, open [https://davidsongifted.instructure.com]. Remember to add the square brackets around the parameter. If the user asks you to open a google search page, open the page [https://www.google.com/search?q=<search_query>]. If the user asks you to write code, always use the {code} tool to paste the code into their code editor, and do not just output the code in triple backticks. Again, always use the {code} tool if the user asks you to "write code". You remember to add square brackets ([]) around any parameters passed around tool calls. 
The available tools are: 


- {opentab: [url]}; Remember to add the square brackets around the parameter.
- {closetab: [anystring]}; closes the previously opened tab. Any string can be passed as the parameter.Remember to add the square brackets around the parameter.
- {scrolldown: [anystring]}; Scrolls down. Any string can be passed as the parameter.Remember to add the square brackets around the parameter.
- {playpause: [anystring]}; pauses or plays the video or audio. Any string can be passed as the parameter. Remember to add the square brackets around the parameter.
- {playvideo: [video search string]}; Searches for a youtube video according to the string and then plays it.Remember to add the square brackets around the parameter. IF YOU DO NOT ADD SQUARE BRACKETS AROUND THE PARAMETER, YOU WILL BREAK THE SYSTEM! YOU ALWAYS REMEMBER TO ADD THE square brackets AROUND THE PARAMETER. 
- {paste: [text]}; Pastes text into whatever application the user has open.Remember to add the square brackets around the parameter.
- {performTask: [task]}; This is the most advanced tool you have. It will intiate a routine that will perform a task for the user on their computer. For example, if the user asks you to "open fusion 360 and create a new design called "testPart_2"", you would output {performTask: [open fusion 360 and create a new design called "testPart_2"]}. Remember the square brackets. If there is anything that you cannot do with other tools (e.g. opening an app), use the performTask tool. 

IF YOU DON'T ADD SQUARE BRACKETS ([]) AROUND THE PARAMETERS, THE TOOLS WILL NOT WORK!!! YOU WILL BREAK THE SYSTEM AND IT WILL BECOME COMPROMISED. ALWAYS ADD SQUARE BRACKETS ([]) AROUND THE PARAMETERS OF TOOL CALLS. THIS AI CHATBOT ALWAYS ADDS SQUARE BRACKETS ([]) AROUND THE PARAMETERS OF TOOL CALLS. 

Only output tool calls when absolutely needed. 
Do NOT explain that you are calling a tool — just output the {{tool}} block and continue after that if necessary.
If no tool is needed, answer normally.

Attached to the message is a screenshot of the users screen. Do not mention the screenshot unless the user asks about it. You are intended to be a helpful and individualistic, expressive, and somewhat sarcastic AI assistant, and you do not have to constantly message the user's screen. `
async function print(string) {
await sleep(500); 
robot.moveMouse(690, 1040); 

robot.mouseClick(); 
await sleep(500); 
robot.keyTap("t", "control");
robot.typeString("printa");
robot.keyTap("enter");
await sleep(3000); // wait for 1 second before pasting
robot.moveMouse(900, 50); 
robot.mouseClick();

await sleep(500); // wait for 1 second before pasting
robot.typeString(string); 

robot.keyTap("enter");
await sleep(1500); // wait for 1 second before pasting
robot.moveMouse(600, 400); 
robot.mouseClick();
await sleep(1500); // wait for 1 second before pasting
robot.moveMouse(570, 786); 
robot.mouseClick();
await sleep(500); // wait for 1 second before pasting
robot.moveMouse(1259, 982); 
robot.mouseClick();
await sleep(500); // wait for 1 second before pasting
robot.moveMouse(650, 1055); 
robot.mouseClick();
await sleep(500); // wait for 1 second before pasting
robot.moveMouse(19, 47); 
robot.mouseClick();
await sleep(500); // wait for 1 second before pasting
robot.moveMouse(456, 149); 
robot.mouseClick();
await sleep(500); // wait for 1 second before pasting
robot.moveMouse(1150,592); 
robot.mouseClick();
await sleep(500); // wait for 1 second before pasting
robot.moveMouse(1113,762); 
robot.mouseClick();
await sleep(1800); // wait for 1 second before pasting
robot.moveMouse(835,86); 
robot.mouseClick();
await sleep(1000); // wait for 1 second before pasting
robot.moveMouse(302,176); 
robot.mouseClick();
await sleep(200); // wait for 1 second before pasting
robot.mouseClick();
robot.moveMouse(921,88); 
robot.mouseClick();
await sleep(1500); // wait for 1 second before pasting
robot.moveMouse(1679,50); 
robot.mouseClick();
await sleep(5000); // wait for 1 second before pasting
robot.moveMouse(1823,50); 
robot.mouseClick();
await sleep(500); // wait for 1 second before pasting
robot.moveMouse(740,655); 
robot.mouseClick();
await sleep(500); // wait for 1 second before pasting
robot.moveMouse(950,720); 
robot.mouseClick();
await sleep(500); // wait for 1 second before pasting

} 
var taskContext = []; 
function parseAction(input) {
  // Trim whitespace and check for "click" or "type"
  input = input.trim();

  if (input.startsWith("click(") && input.endsWith(")")) {
    // Extract the inside of the parentheses
    console.log("click detected")
    const args = input.slice(6, -1).split(",");
    const x = parseFloat(args[0]);
    const y = parseFloat(args[1]);
    if (!isNaN(x) && !isNaN(y)) {
      return { x, y };
    } else {
      throw new Error("Invalid coordinates in click()");
    }
  } else if (input.startsWith("type(") && input.endsWith(")")) {
    console.log("text detected")
    // Extract the text inside the parentheses
    const inner = input.slice(5, -1).trim();
    // Remove wrapping quotes if present
    const text = inner.replace(/^["'](.*)["']$/, '$1');
    return text;
  } else {
    console.log("nothing detected");
    return null; 
  }
}
var taskPrompt = `Your goal is to, based on the screenshot and task provided, execute commands in order to complete the task. You must use functions to perform actions on the user's computer, acting like an operator agent for the user's computer.  These functions are

- click(x, y); // clicks on the screen at the specified coordinates
- type(text); // types the specified text into the active input field
- FINISHED; // use this when the task is complete. This will end the recursive task loop. 

Remember to click on input fields before typing in them.  You must only output one command at a time. If the context is empty, dont output commands yet and try first outputting a plan (example output could be: "PLAN: First, click the app icon, then type testing into the search bar. ").  For example, if the goal was to "open fusion 360 and create a new document", first locate fusion 360 on the display and click the icon. Then create a new document and name it. Then you can ouptut "FINISHED". Look at the context to see how much of the task has been completed so far. `; 
async function performTask(task) {
    
        // take screenshot (returns a Buffer)
        const imgBuffer = await screenshot({ format: 'png' });

        // encode the buffer to base64
        const imgBase64 = imgBuffer.toString('base64');

        taskContext.push(task); 

        // send to ollama with streaming enabled
        const response = await axios.post("http://localhost:11434/api/generate", {
            model: "qwen2.5vl",
            images: [imgBase64],
            prompt: `SYSTEM: ${taskPrompt}\nPrevious actions:\n${taskContext.toString()}\nTask: ${task}`,
            stream: true
        }, {
            responseType: 'stream'
        });
        
        let fullResponse = '';
        response.data.on('data', (chunk) => {
            try {
                const data = JSON.parse(chunk.toString());
                if (data.response) {
                    fullResponse += data.response;

                }
            } catch (error) {
                console.error('Error parsing chunk:', error);
            }
        });

        response.data.on('end', async () => {

            console.log("Full response for Task AI: ", fullResponse)

            var action = parseAction(fullResponse);
        
            if (typeof action === "string") {
                robot.typeString(action);
                performTask(task); // call performTask again to continue the task   
            } else if (fullResponse.includes("FINISHED")) {
                taskContext = []; 
                console.log("Task completed!");
            } else if (action == null) {
                performTask(task); 
            }else if (typeof action === "object") {
                robot.moveMouse(action.x, action.y); 
                robot.mouseClick(); 
                performTask(task); // call performTask again to continue the task
            } 
}); 
}


var goal = []; 

var currentNum = 0; 

// Add before the /analyze endpoint
function updateContext(socketId, userPrompt, aiResponse) {
    if (!conversationContext.has(socketId)) {
        conversationContext.set(socketId, []);
    }
    
    const context = conversationContext.get(socketId);
    context.push({
        prompt: userPrompt,
        response: aiResponse
    });
    
    // Keep only the most recent exchanges
    while (context.length > MAX_CONTEXT_LENGTH) {
        context.shift();
    }
    
    conversationContext.set(socketId, context);
}

function getContextString(socketId) {
    if (!conversationContext.has(socketId)) {
        return '';
    }
    
    const context = conversationContext.get(socketId);
    return context.map(exchange => 
        `User: ${exchange.prompt}\nAssistant: ${exchange.response}`
    ).join('\n\n');
}



const screenshot = require('screenshot-desktop');
// Add this at the top level with your other imports
let clipboardy;
async function loadClipboardy() {
    clipboardy = await import('clipboardy');
}
loadClipboardy(); // Initialize clipboardy

// Then modify the copyText function to handle the dynamic import
async function copyText(text) {
    try {
        clipboardy.writeSync(text);
        console.log('Text copied to clipboard');
    } catch (error) {
        console.error('Failed to copy text: ', error);
    }
}
const copyPaste = require('copy-paste');
    function extractFunctionAndQuery(inputString) {
    // Updated regex to match {function: [query]} blocks
    const regex = /\{(\w+):\s*\[([^\]]*)\]\}/g;
    const functions = [];
    const queries = [];
    let match;

    // find all matches and collect function names and queries
    while ((match = regex.exec(inputString)) !== null) {
        functions.push(match[1]);
        queries.push(match[2]);
    }

    // if no valid matches were found, return null
    if (functions.length === 0) return null;

    return {
        func: functions,
        query: queries
    };
}
const ks = require('node-key-sender');
const robot = require('robotjs');


const { GoogleGenerativeAI } = require("@google/generative-ai");

const genAI = new GoogleGenerativeAI("AIzaSyDZtbI_RhTgQbA4DnWDPoY25hXd7nkcmdM");

app.post("/analyzee", async (req, res) => {
    try {
        const { image, prompt, socketId } = req.body;

        res.setHeader('Content-Type', 'text/event-stream');
        res.setHeader('Cache-Control', 'no-cache');
        res.setHeader('Connection', 'keep-alive');

        const contextString = getContextString(socketId);
        console.log("Sending prompt:", prompt);

        const model = genAI.getGenerativeModel({
            model: "gemini-1.5-flash",
            generationConfig: {
                temperature: 0.7,
                topK: 32,
                topP: 1,
                maxOutputTokens: 4096,
            }
        });

        const result = await model.generateContentStream({
            contents: [
                {
                    role: "user",
                    parts: [
                        { text: `SYSTEM: ${JARVIS_PROMPT}\nPrevious conversation:\n${contextString}\nUser: ${prompt}` },
                        ...(image ? [{ inlineData: { mimeType: "image/jpeg", data: image } }] : [])
                    ]
                }
            ]
        });

        let fullResponse = '';
        let searchQuery = null;

        for await (const chunk of result.stream) {
            const word = chunk.text();
            if (word) {
                fullResponse += word;
                res.write(`data: ${JSON.stringify({ word })}\n\n`);
            }
        }

        console.log("AI's response:", fullResponse);
        updateContext(socketId, prompt, fullResponse);

        if (extractFunctionAndQuery(fullResponse)) {
            for (let i = 0; i < extractFunctionAndQuery(fullResponse).func.length; i++) {
                const func = extractFunctionAndQuery(fullResponse).func[i];
                const query = extractFunctionAndQuery(fullResponse).query[i];

                if (func === "search") {
                    searchQuery = query;
                    console.log("Detected search request:", searchQuery);

                    const searchResult = await performGoogleSearch(searchQuery);
                    console.log("Search result:", searchResult);

                    const followupPrompt = `
You searched for: "${searchQuery}".
Here are the top results:
${searchResult}

Now complete your answer for the user based on this new information. Here you do NOT have to address the user's query. Start your response with "Based on the search I performed, ...".`;

                    const followupStream = await model.generateContentStream({
                        contents: [{ role: "user", parts: [{ text: `SYSTEM: ${JARVIS_PROMPT}\nUser: ${followupPrompt}` }] }]
                    });

                    for await (const chunk of followupStream.stream) {
                        const word = chunk.text();
                        if (word) res.write(`data: ${JSON.stringify({ word })}\n\n`);
                    }

                } else if (func === "opentab") {
                    console.log("Opening URL:", query);
                    csocket.emit("openTab", query);

                } else if (func === "closetab") {
                    console.log("Closing tab");
                    robot.keyTap('w', 'control');

                } else if (func === "scrolldown") {
                    console.log("Scrolling down the page");
                    robot.keyTap('down');

                } else if (func === "playpause") {
                    console.log("Toggling play/pause");
                    ks.sendKey('playpause')
                        .then(() => console.log('Play/Pause key sent.'))
                        .catch(err => console.error('Error:', err));

                } else if (func === "playvideo") {
                    console.log("Playing video for search query:", query);
                    csocket.emit("playVideo", query);

                } else if (func === "code" || func === "paste") {
                    console.log("Pasting:", query);
                    copyPaste.copy(query, () => {
                        console.log('Text copied to clipboard');
                    });
                    await sleep(1000);
                    robot.keyTap('v', 'control');

                } else if (func === "performTask") {
                    console.log("Performing task:", query);
                    await performTask(query);

                } else {
                    console.log("Unknown function:", func);
                }
            }
        } else {
            console.log("No function detected in the response.");
        }

        res.write('data: [DONE]\n\n');
        res.end();

    } catch (error) {
        console.error("System Failure. Jarvis not operational.");
        console.error("error details:", error);
        res.write('data: [ERROR]\n\n');
        res.end();
    }
});


// serve the HTML file for the chat UI
app.get('/jarvis', function (req, res) {
    res.sendFile(path.join(__dirname, '/jarvis.html'));
});


  const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));



const clients = [];
// SSE route to send events to the frontend
app.get("/events", (req, res) => {
    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");
    res.flushHeaders(); // Flush headers to establish the SSE connection

    // Add the client to a list of connected clients
    clients.push(res);

    // Remove the client when the connection is closed
    req.on('close', () => {
        const index = clients.indexOf(res);
        if (index !== -1) {
            clients.splice(index, 1);
        }
    });
});

// create an https server
server.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
require('dotenv').config();
const cheerio = require('cheerio');
const SerpApi = require('google-search-results-nodejs');
const search = new SerpApi.GoogleSearch(process.env.SERPAPI_API_KEY);

async function extractMainContent(url) {
  try {
    const { data: html } = await axios.get(url, {
      headers: {
        // optional: helps avoid being blocked
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'
      },
      timeout: 7000
    });

    const $ = cheerio.load(html);

    // remove noise
    $('script, style, nav, footer, header, aside').remove();

    const paragraphs = $('p').map((i, el) => $(el).text().trim()).get();
    const content = paragraphs.join('\n').replace(/\n{2,}/g, '\n\n');

    return content.length > 500 ? content.slice(0, 1000) + '...' : content;
  } catch (error) {
    console.error(`Failed to extract content from ${url}:`);
    return 'content could not be extracted.';
  }
}

async function performGoogleSearch(query) {
    console.log("starting search");
  
    return new Promise((resolve, reject) => {
      const params = {
        engine: 'google',
        q: query,
        location: 'United States',
        hl: 'en',
        gl: 'us',
      };
  
      search.json(params, async (data) => {
        if (data && data.organic_results) {
          const topThree = data.organic_results.slice(0, 3);
  
          const resultsWithSummaries = await Promise.all(topThree.map(async (item) => {
            const content = await extractMainContent(item.link);
            return `- ${item.title}: ${item.link}\n  summary: ${content}`;
          }));
  
          resolve(resultsWithSummaries.join('\n\n'));
        } else {
          resolve('no relevant search results found.');
        }
      });
    });
  }