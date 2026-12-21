import s2.S2Keys as K
import com.kms.katalon.core.webui.keyword.WebUiBuiltInKeywords as WebUI

K.start()
try {
    Map u = K.createUser('kat19', 1)
    K.clearSession()
    K.openMyBookings(u)
    K.waitCards(1)
    WebUI.click(K.CANCEL)
    K.waitEmptyMessage()
    WebUI.verifyEqual(K.cardCount(), 0)
    K.shot('S2-KAT-19')
} finally {
    K.stop()
}
