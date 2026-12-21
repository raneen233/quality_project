import s2.S2Keys as K
import com.kms.katalon.core.webui.keyword.WebUiBuiltInKeywords as WebUI

K.start()
try {
    Map other = K.createUser('kat18-oth', 1)
    Map u = K.createUser('kat18', 0)
    WebUI.verifyEqual(K.bookingsOf(other).size(), 1)
    K.clearSession()
    K.openMyBookings(u)
    K.waitEmptyMessage()
    WebUI.verifyEqual(K.cardCount(), 0)
    K.shot('S2-KAT-18')
} finally {
    K.stop()
}
