import s2.S2Keys as K
import com.kms.katalon.core.webui.keyword.WebUiBuiltInKeywords as WebUI

K.start()
try {
    Map u = K.createUser('kat15', 1)
    K.clearSession()
    K.openMyBookings(u)
    K.waitCards(1)
    WebUI.click(K.CANCEL)
    K.waitCards(0)
    WebUI.verifyEqual(K.bookingsOf(u).size(), 0)
    K.shot('S2-KAT-15')
} finally {
    K.stop()
}
