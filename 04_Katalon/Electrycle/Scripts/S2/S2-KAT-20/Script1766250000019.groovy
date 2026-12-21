import s2.S2Keys as K
import com.kms.katalon.core.webui.keyword.WebUiBuiltInKeywords as WebUI

K.start()
try {
    Map u = K.createUser('kat20', 1)
    K.clearSession()
    K.openMyBookings(u)
    K.waitCards(1)
    WebUI.refresh()
    K.waitBookingsLoaded()
    K.waitCards(1)
    WebUI.verifyEqual(WebUI.getText(K.CARD_TITLE), K.firstService().name)
    K.shot('S2-KAT-20')
} finally {
    K.stop()
}
