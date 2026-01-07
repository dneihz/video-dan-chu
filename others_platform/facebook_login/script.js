$(document).ready(function() {

var minimize = document.getElementById("minimize");
var square = document.getElementById("square");
var exit = document.getElementById("exit");
var titleBar = document.getElementById("title-bar");
var body = document.body;

if (!minimize || !square || !exit || !titleBar) {
  console.error('Required elements not found');
  return;
}

// Set body to fullscreen
body.style.width = '100vw';
body.style.height = '100vh';
body.style.margin = '0';
body.style.padding = '0';
body.style.overflow = 'hidden';

////////////////// Hover listeners //////////////////
minimize.addEventListener('mouseover', function handleMouseOver() {
  minimize.style.backgroundColor = 'rgba(0, 0, 0, 0.09765625)';
  minimize.style.cursor = 'context-menu';
});

minimize.addEventListener('mouseout', function handleMouseOut() {
  minimize.style.backgroundColor = '#d6dae0';
  minimize.style.cursor = 'default';
});

square.addEventListener('mouseover', function handleMouseOver() {
  square.style.backgroundColor = 'rgba(0, 0, 0, 0.09765625)';
  square.style.cursor = 'context-menu';
});

square.addEventListener('mouseout', function handleMouseOut() {
  square.style.backgroundColor = '#d6dae0';
  square.style.cursor = 'default';
});

exit.addEventListener('mouseover', function handleMouseOver() {
  exit.style.backgroundColor = '#E81123';
  exit.style.cursor = 'context-menu';
});

exit.addEventListener('mouseout', function handleMouseOut() {
  exit.style.backgroundColor = '#d6dae0';
  exit.style.cursor = 'default';
});

titleBar.addEventListener('mouseover', function handleMouseOver() {
  titleBar.style.cursor = 'context-menu';
});

titleBar.addEventListener('mouseout', function handleMouseOver() {
  titleBar.style.cursor = 'default';
});


//////////////// Make window draggable start ////////////////
// Make the DIV element draggable:
var draggable = $('#window');
var title = $('#title-bar');

title.on('mousedown', function(e){
	var dr = $(draggable).addClass("drag");
	height = dr.outerHeight();
	width = dr.outerWidth();
	ypos = dr.offset().top + height - e.pageY,
	xpos = dr.offset().left + width - e.pageX;
	$(document.body).on('mousemove', function(e){
		var itop = e.pageY + ypos - height;
		var ileft = e.pageX + xpos - width;
		if(dr.hasClass("drag")){
			dr.offset({top: itop,left: ileft});
		}
	}).on('mouseup', function(e){
			dr.removeClass("drag");
	});
});
//////////////// Make window draggable end ////////////////


////////////////// Onclick listeners //////////////////
// X button functionality
$("#exit").click(function(){
    $("#window").css("display", "none");
    // Gửi message đến parent để đóng overlay
    window.parent.postMessage({ type: 'closeSocialLogin' }, '*');
  });

// Maximize button functionality
$("#square").click(enlarge);

function enlarge(){
  if(square.classList.contains("enlarged")){
    $("#window").css({"width": "40%", "height": "auto", "top": "50%", "left": "50%", "transform": "translate(-50%, -50%)"});
    $("#square").removeClass("enlarged");
  }
  else{
    $("#window").css({"width": "100vw", "height": "100vh", "top": "0", "left": "0", "transform": "none"});
    $("#square").addClass("enlarged");
  }
}

}); // Close document.ready

// Listen for messages from inner iframe (login-form.html) and relay to outer window (App.tsx)
window.addEventListener('message', function(event) {
  console.log("[FACEBOOK SCRIPT] Received message:", event.data);
  
  if (event.data?.type === 'socialLoginSuccess' || event.data?.type === 'closeSocialLogin') {
    console.log("[FACEBOOK SCRIPT] Relaying message to parent window");
    // Relay the message to the parent window (App.tsx through outer iframe)
    window.parent.postMessage(event.data, '*');
  }
});