import s2.S2Keys as K
import com.kms.katalon.core.webui.keyword.WebUiBuiltInKeywords as WebUI

K.start()
try {
    Map u = K.createUser('kat16', 2)
    K.clearSession()
    K.openMyBookings(u)
    K.waitCards(2)
    WebUI.click(K.CANCEL)
    K.waitCards(1)
    List left = K.bookingsOf(u)
    WebUI.verifyEqual(left.size(), 1)
    WebUI.verifyEqual(left[0]._id, u.bookingIds[1])
    K.shot('S2-KAT-16')
} finally {
    K.stop()
}
