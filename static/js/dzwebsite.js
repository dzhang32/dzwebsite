/* using jquery select the correct element classes inside the .navbar */
$('.nav-link, .navbar-brand, .fas, .landing-scroll-button').click(function () {
    /* extract the href */
    var sectionTo = $(this).attr('href');

    /* animate the scrolling to be smooth */
    $('html, body').animate({
        scrollTop: $(sectionTo).offset().top
    }, 1000); /* this is the time taken to reach the other section */
});
