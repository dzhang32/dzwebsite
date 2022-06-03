/* using jquery select the correct element classes inside the .navbar */
$('.nav-link, .navbar-brand, .fas, .landing-scroll-button').click(function () {
    /* extract the href */
    var sectionTo = $(this).attr('href');

    /* animate the scrolling to be smooth */
    $('html, body').animate({
        scrollTop: $(sectionTo).offset().top
    }, 1000); /* this is the time taken to reach the other section */
});

function check_nav_scroll() {
    /* grab the elements required */
    var $nav_link = $(".nav-link");
    var $nav_toggler = $(".navbar-toggler");
    var $nav_brand = $(".navbar-brand");
    var $landing_background = $(".landing-background");

    /* shift the status to scrolled if scroll past 90% of landing background height */
    $nav_link.toggleClass("scrolled", $(this).scrollTop() > $landing_background.height() * 0.9);
    $nav_toggler.toggleClass("scrolled", $(this).scrollTop() > $landing_background.height() * 0.9);
    $nav_brand.toggleClass("scrolled", $(this).scrollTop() > $landing_background.height() * 0.9);
}

$(document).scroll(function () {
    check_nav_scroll()
});

$(document).ready(function () {
    check_nav_scroll()
});
