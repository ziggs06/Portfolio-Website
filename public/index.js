$(document).ready(function(){
    $(".svg-icon-link").hover( //hover takes 2 params, mouseeneter and mouseleave
        function(){
            $(this).find(".social-icon").css("transform", "scale(1.5)");
        },
        function(){
            $(this).find(".social-icon").css("transform", "scale(1)");
        }
    );


    $("button").hover(
        function(){
            $(".arrow-icon").show();
        },
        function(){
            $(".arrow-icon").hide();
        }
    )
})

async function displayAlert(){
    try{
        const email = document.getElementById('email').value;

        const response = await fetch('/emails', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({  email:email  })
        });

        if (!response.ok){
            throw new Error(`HTTP error! status: ${response.status}`)
        }

        const data = await response.json();
        alert('Thank you. We will be in touch')
        console.log(data)
        return data
        
    } catch (error) {
        console.error('Error:', error);
        alert('Sorry, there was an error saving your email.');
        throw error
    }
    
}

