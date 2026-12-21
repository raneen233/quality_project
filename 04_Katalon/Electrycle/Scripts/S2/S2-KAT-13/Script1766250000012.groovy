import s2.S2Keys as K
import com.kms.katalon.core.webui.keyword.WebUiBuiltInKeywords as WebUI

K.start()
try {
    Map u = K.createUser('kat13', 1)
    K.clearSession()
    K.openMyBookings(u)
    K.waitCards(1)
    String card = K.js("return document.querySelector('.card').innerText")
    K.check(card.contains('S2 Tester'), 'card has no name')
    K.check(card.contains('01012345678'), 'card has no phone')
    WebUI.verifyElementText(K.BADGE, 'Pending')
    K.check(card.contains('Cancel Booking'), 'card has no Cancel Booking button')
    K.shot('S2-KAT-13')
} finally {
    K.stop()
}
