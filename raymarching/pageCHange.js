function pageC(i){
    switch(i){
        case 1:{
            document.querySelector("#pageOne").style.visibility = "visible";
            TweenLite.to("#pageOne",2,{opacity:"100%"})
            TweenLite.to("#c",2,{marginLeft:"50vw"})
            break;
        }
        case 2:{
            document.querySelector("#pageOne").style.visibility = "hidden";
            TweenLite.to("#pageOne",2,{opacity:"0%"})
            TweenLite.to("#c",2,{marginLeft:"0vw"})
            break;
        }
    }
}



const  cursorM =(e)=>{
    const x = e.clientX
    const y = e.clientY;
    const cursor = document.querySelector(".cursorOut")
    cursor.style.transform = `translate3d(calc(${e.clientX}px - 50%), calc(${e.clientY}px - 50%), 0)`}

function down(){
    TweenLite.to(".cursorIn",0.5,{width:"100%",height:"100%",ease:"circ"})
    TweenLite.to(".cursorOut",0.5,{   
        borderTopWidth:0,
        borderRightWidth:0,
        borderBottomWidth:0, 
        borderLeftWidth:0,ease:"circ"})
    }
    function up(){
        TweenLite.to(".cursorIn",0.5,{width:"0%",height:"0%",ease:"circ"})
        TweenLite.to(".cursorOut",0.5,{   
            borderTopWidth:0.2+"vw",
            borderRightWidth:0.2+"vw",
            borderBottomWidth:0.2+"vw", 
            borderLeftWidth:0.2+"vw",ease:"circ"})
    
        }
document.addEventListener('mousemove', cursorM);
document.addEventListener('mousedown', down);
document.addEventListener('mouseup', up);