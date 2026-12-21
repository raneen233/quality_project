import s2.S2Keys as K
import com.kms.katalon.core.webui.keyword.WebUiBuiltInKeywords as WebUI

K.start()
try {
    Map u = K.createUser('kat14', 1)
    K.clearSession()
    K.openMyBookings(u)
    K.waitCards(1)
    WebUI.verifyEqual(K.cardCount(), K.bookingsOf(u).size())
    K.shot('S2-KAT-14')
} finally {
    K.stop()
}
