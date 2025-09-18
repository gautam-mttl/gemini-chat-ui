const sideNavigation = document.querySelector(".sideNavigation"),
    sideBarToggle = document.querySelector(".fa-bars"),
    startContentUl = document.querySelector(".startContent ul"),
    inputArea = document.querySelector(".inputArea input"),
    sendRequest = document.querySelector(".fa-paper-plane"),
    chatHistoryUl = document.querySelector(".chatHistory ul"),
    startContent = document.querySelector(".startContent"),
    chatContent = document.querySelector(".chatContent"),
    results = document.querySelector(".results"),

    promptQuestions = [
    {
        question: "Write one thank you note to my interviewer",
        icon: "fa-solid fa-wand-magic-sparkles",
    },
    {
        question: "Help me plan a game night with 4 friends",
        icon: "fa-solid fa-gamepad",
    },
    {
        question: "Suggest 5 new trendy songs",
        icon: "fa-solid fa-music",
    },
    {
        question: "What are ServiceNow CSA and CAD exams!",
        icon: "fa-solid fa-lightbulb",
    },
    ];

//On load display prompt suggestion Questions
window.addEventListener("load",()=>{
    promptQuestions.forEach((data) => {
        let item = document.createElement('li');

        item.innerHTML = `
        <div class="promptSuggestion">
            <p> ${data.question}</p>
            <div class="icon">
                <i class= "${data.icon}"></i> 
            </div>
        </div>`;

        startContentUl.append(item); 

        //when prompt suggestion question is clicked
        item.addEventListener("click", ()=>{
            getGeminiResponse(data.question, true);
        })
    });
});

// If the element already has the class(that is specified), classList.toggle() removes it; if the element does not have the class, toggle() adds it. It effectively switches the presence of the class on or off.

sideBarToggle.addEventListener("click", ()=>{
    sideNavigation.classList.toggle("expandClose");           
});

// When user starts typing then only send button shows
inputArea.addEventListener("keyup",(e)=>{
    //console.log(e.target.value)
    if(e.target.value.length > 0){
        sendRequest.style.display = 'inline';
    }else{
        sendRequest.style.display = 'none';
    }
});

//when send is clicked
sendRequest.addEventListener("click",()=>{
    getGeminiResponse(inputArea.value, true);
});


//two paramaters question and appenhistoy.  Question will be value passed on depending on wheter send is clicked or suggested  question.
//Append history for wether to append to chat history or not
function getGeminiResponse(question, appendHistory){
    console.log(question);

//append the question from (send and suggested question) to the chat history.
    if (appendHistory){

        let historyLi = document.createElement("li");
        historyLi.innerHTML = `<i class="fa-regular fa-message"></i> ${question}`
        chatHistoryUl.append(historyLi);

        historyLi.addEventListener('click', ()=>{
            getGeminiResponse(question,false);
        });
    }

//------in function code separation---------
//When request is sent then to display the response
    results.innerHTML= "";
    inputArea.value= "";

    startContent.style.display ="none";                //hidden and removed from doucment layout
    chatContent.style.display ="block";                //visible and behaves as a block element    

    let resultTitle = `
    <div class="resultTitle">
        <img src="https://i.pinimg.com/1200x/55/f6/40/55f6401b3219ed5826e232d157faf64d.jpg" /> 
        <p> ${question} </p>
    </div>
    `;

    let resultData = `
    <div class="resultData">
        <img src="https://upload.wikimedia.org/wikipedia/commons/5/51/Gemini_sparkle_v002.svg" /> 
        <div class="loader">
            <div class="animatedBG"></div>
            <div class="animatedBG"></div>
            <div class="animatedBG"></div>
        </div>
    </div>
    `;

    results.innerHTML+= resultTitle;                   //here we add these two div classes to results
    results.innerHTML+= resultData;                

//---------FETCHING THE API RESPONSE----------
//fetch(url, options) method sends a network request to the specified URL. The second parameter, OPTIONS, is an object to configure the request.
//The question is packaged in JSON format and sent to the AI API using the POST method

    const AIURL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-lite:generateContent?key=AIzaSyDHx1RfJ0y70XKUNoZfI5AnhnAPzA4RvQI`;
    fetch(AIURL,{
        method:"POST",
        body: JSON.stringify({ contents: [{ parts: [{ text: question }] }] }),
    })
        .then((response) => {                          //pocesses the raw response and response.json() parses the server’s response body into a JavaScript object/array
            return response.json()
        })                                      
        .then((data) => {                                                                  
            console.log(data);
            //remove the 3 animation lines.                                                                 
            document.querySelector(".results .resultData").remove();                       

            //Display more readable response
            let responseData = jsonEscape(data.candidates[0].content.parts[0].text);

            let responseArray = responseData.split("**");              //Text between "**" is likely intended to be highlighted. so text before(i=0) and after(even indexed) are added as normal text
            let newResponse = "";

            for (let i = 0; i < responseArray.length; i++) {
                if(i==0 || i%2 !==1){                                       //so text before(i=0) and after(even indexed) are added as normal text
                    newResponse += responseArray[i];
                }else{                                                      //only odd-indexed parts (1, 3, 5...) are styled differently, bold and spaces are replaced with non-breaking spaces (&nbsp):
                    newResponse += "<strong>" + responseArray[i].split(" ").join("&nbsp") + "</strong>";
                }
            };

            let newResponse2 = newResponse.split("*").join(" ");
            
            // let textArea = document.createElement("textArea");
            // textArea.innerHTML = newResponse2;  

            results.innerHTML += `
            <div class="resultResponse">
                <img src="https://upload.wikimedia.org/wikipedia/commons/5/51/Gemini_sparkle_v002.svg" />
                <p id="typeEffect"></p>
            </div>
            `;
            
            //it creates a typing effect where each word is appended one at a time
            let newResponseData = newResponse2.split(" ");
            for (let j = 0; j < newResponseData.length; j++) {
                timeOut(j, newResponseData[j] + " ");
            };
        });
};

///Fucntion To create the typing effect, timeout executes once everytime after the given time
const timeOut = (index,nextWord) => {
    setTimeout(function(){
        document.getElementById("typeEffect").innerHTML += nextWord;
    }, 40 * index );
};

//we call this function in the html where new chat button is there ont he event of clicking.
function newChat(){
    startContent.style.display = "block";
    chatContent.style.display = "none";
};

//To convert \n and \n\n new line to <br> tag for browser to generate more Readable response
function jsonEscape(str){
    return str
        .replace(/\r?\n\n/g, "<br>")
        .replace(/\r?\n/g, "<br>");

};

