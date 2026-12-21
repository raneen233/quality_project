import s2.S2Keys as K
import com.kms.katalon.core.webui.keyword.WebUiBuiltInKeywords as WebUI

K.start()
try {
    Map u = K.createUser('kat12', 0)
    K.clearSession()
    K.openMyBookings(u)
    K.waitEmptyMessage()
    WebUI.verifyEqual(K.cardCount(), 0)
    K.shot('S2-KAT-12')
} finally {
    K.stop()
}
