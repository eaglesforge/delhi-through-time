'use strict';
const recordings={
 "b5000": [
  17.61,
  "Five thousand years before the common era. Long before Delhi had walls, the Yamuna could cut a new channel and leave an old bend dry. Look at the higher ground beside the floodplain. A family might have sheltered there. The river you see is one possible route."
 ],
 "b900": [
  18.37,
  "Around nine hundred B.C., look at the mound where Purana Qila will one day stand. Fragments of painted grey pottery tell us people lived here. They leave us with a question. Could this be the place remembered as Indraprastha? The evidence is still open to interpretation."
 ],
 "a450": [
  18.69,
  "By four hundred and fifty, in the Gupta period, generations had returned to this high bank. Excavators have found pottery from several different eras here. Imagine a path down to the river, small clusters of homes, and fields on the lower ground, within reach of the floods."
 ],
 "a1100": [
  20.44,
  "Now it’s eleven hundred. We’ve moved southwest to the rocky ridge at Mehrauli. The Tomara rulers built a stronghold here called Lal Kot, traditionally associated with Anangpal. Trace the first loop of stone. Outside it, thorn trees give way to clearings where animals could graze."
 ],
 "a1180": [
  18.11,
  "Eleven eighty. Under Prithviraj the Third, the Chauhans have enclosed a much larger settlement. This is Qila Rai Pithora. Can you see the older wall of Lal Kot inside the new one? That overlap is why the two forts often count as one city."
 ],
 "f1": [
  11.56,
  "At Lal Kot, broken stretches of stonework near the Qutb complex mark the early stronghold. Look for the inner circuit, tucked inside the much larger Chauhan enclosure."
 ],
 "f2": [
  13.03,
  "At Qila Rai Pithora, sections of rampart still stand around Mehrauli and Saket. Modern streets divide the old enclosure. The dashed line shows where the wall may once have continued."
 ],
 "f3": [
  12.8,
  "Here at Siri, archaeologists have uncovered curved bastions and parts of the rubble wall. Much of the old enclosure is now occupied by Shahpur Jat and the surrounding neighbourhoods."
 ],
 "f4": [
  12.69,
  "Tughlaqabad retains long stretches of sloping walls, gateways and traces of streets. Look across the causeway to the tomb. It stands in a separate enclosure below the fort."
 ],
 "f5": [
  12.07,
  "South of Tughlaqabad, the smaller hill fort of Adilabad still has stone defences around a ruined interior. Much of the water that once separated the strongholds has gone."
 ],
 "f6": [
  13.08,
  "At Jahanpanah, look for the dam at Satpula and the ruins of Bijay Mandal. Those landmarks help us place a capital whose defences now survive in scattered sections among houses."
 ],
 "f7": [
  13.09,
  "At Firoz Shah Kotla, the ancient pillar from Topra still stands on its stepped platform. Nearby are a mosque, a round well and broken walls. The river now runs farther east."
 ],
 "f8": [
  12.75,
  "At Purana Qila, high walls and gateways enclose the mosque, the octagonal Sher Mandal and excavated ground. Look east. The Yamuna has moved away from this side of the fort."
 ],
 "f9": [
  12.85,
  "Salimgarh still stands beside the railway. Once an island fortress, it is now separated from the main river by roads and reclaimed land. Today it forms part of the Red Fort complex."
 ],
 "f10": [
  13.06,
  "Inside the Red Fort, sandstone walls, audience halls and riverside pavilions survive alongside colonial barracks. Many palace buildings disappeared in the clearances that followed the revolt of eighteen fifty-seven."
 ],
 "f11": [
  13.81,
  "In Shahjahanabad, four old gateways remain among the streets and markets. A surviving stretch of wall near Delhi Gate recalls the defences of the city itself, quite separate from the walls of the Red Fort."
 ],
 "a1230": [
  20.66,
  "Twelve thirty. The Ghurid victory over Prithviraj has brought new rulers to Delhi. Aibak began the Qutb Minar, and Iltutmish has carried the work higher. Beside it stands a mosque, with stonework reused from older buildings. To the southwest, notice the reservoir called Hauz-i-Shamsi."
 ],
 "a1290": [
  19.36,
  "In twelve ninety, follow the road east towards the Yamuna. A palace settlement called Kilokhari has grown here. Jalaluddin Khalji takes the throne, and the court draws merchants to its markets and gardens. Meanwhile, the older city at Mehrauli is still very much alive."
 ],
 "a1310": [
  19.33,
  "Thirteen ten. Facing the threat of Mongol attacks, Alauddin Khalji has fortified Siri, northeast of the old city. But how do you supply a capital so far from the river? Look west. A great reservoir collects the rain. Today we call it Hauz Khas."
 ],
 "a1325": [
  18.85,
  "By thirteen twenty-five, Ghiyasuddin Tughlaq has built a formidable capital on a rocky hill. Look at the sloping bastions of Tughlaqabad. Down below, a causeway crosses the water to his tomb. The court will soon move on. Much of this stonework will survive."
 ],
 "a1327": [
  17.93,
  "Thirteen twenty-seven. Across the low ground, Muhammad bin Tughlaq has added a smaller fort, Adilabad. Follow the raised route between the hills. Water once filled much of this hollow. Beyond it, imagine herders guiding animals through the dry scrub."
 ],
 "a1345": [
  17.79,
  "Thirteen forty-five. People already lived between Siri and the old city. Muhammad bin Tughlaq linked them with new walls, creating Jahanpanah. Look south for Satpula. This part of the defences doubled as a dam, with seven main arches to control the water."
 ],
 "a1360": [
  18.85,
  "By thirteen sixty, the court has moved north to the Yamuna. At the heart of Firozabad stands a citadel, with a mosque and a round well. Look for the stepped platform. Firoz Shah had an ancient inscribed pillar brought all the way from Topra and raised here."
 ],
 "a1398": [
  19.6,
  "December, thirteen ninety-eight. Timur defeats the Sultanate army. His forces camp near Hauz Khas and plunder Siri, Jahanpanah and old Delhi. People are killed or driven from their homes. The smoke marks the affected settlements. We don’t know precisely which buildings were lost."
 ],
 "a1526": [
  19.99,
  "It’s April, fifteen twenty-six. Between the older cities, you can pick out village wells, orchards and tomb gardens. Ibrahim Lodi built this enclosure for his father, Sikandar. Within the month, Babur will defeat Ibrahim at Panipat, bringing the Lodi dynasty to an end."
 ],
 "a1538": [
  17.84,
  "Fifteen thirty-eight. On a mound beside the Yamuna, Humayun is building his new capital, Dinpanah. Watch the walls rise around a site already occupied for centuries. Today we know this enclosure as Purana Qila, the Old Fort."
 ],
 "a1545": [
  16.65,
  "By fifteen forty-five, Sher Shah Suri has taken power from Humayun. His builders have reworked the same fortress. Inside its high walls, look for the mosque and the little octagonal tower. The fort we see today carries the work of both courts."
 ],
 "a1546": [
  16.45,
  "Fifteen forty-six. Follow the Yamuna north to this little island. Islam Shah Suri has built a fortress here, Salimgarh. Take a moment to look at the empty bank just to the south. Almost a century will pass before the Red Fort rises there."
 ],
 "a1570": [
  18.72,
  "Fifteen seventy. Akbar is on the throne. Here near Nizamuddin, Humayun’s widow has commissioned a garden tomb for the late emperor. Look at the channels crossing at right angles. They divide the garden into quarters. The winding river once ran much closer to these walls."
 ],
 "a1639": [
  17.67,
  "Sixteen thirty-nine. Shah Jahan has chosen the bank just south of Salimgarh for his new palace fortress. On one side, the Yamuna will help protect the walls and supply water. To the west, there’s room for workshops, markets and an entire new city."
 ],
 "a1644": [
  18.01,
  "In sixteen forty-four, construction is well under way. Watch the masons along the ramparts. Between the projecting bastions, the walls are growing higher. Inside, the palace foundations are taking shape. A narrow arm of the river still separates the two forts."
 ],
 "a1648": [
  19.1,
  "Sixteen forty-eight. Shah Jahan’s Red Fort is complete. The approach from the city crosses a moat. On the river side, look for a row of white pavilions. A watercourse called the Stream of Paradise runs through the royal apartments, linking one pavilion to the next."
 ],
 "a1658": [
  19.22,
  "It’s sixteen fifty-eight. Power is passing from Shah Jahan to Aurangzeb. Follow the canal from the palace gate to the reflecting pool at the heart of Chandni Chowk. Princess Jahanara helped shape this market. Beyond its busy shopfronts, narrow streets lead into residential courtyards."
 ],
 "a1739": [
  18.48,
  "Seventeen thirty-nine. Muhammad Shah’s army has been defeated at Karnal. Nadir Shah enters Delhi. A massacre follows, and the invaders carry away immense wealth, including the Peacock Throne. The palace walls survive. The quiet market recalls the lives lost inside them."
 ],
 "a1803": [
  18.97,
  "Eighteen oh three. East India Company troops defeat the Marathas outside Delhi. The emperor, Shah Alam the Second, remains in the palace, but the Company now controls the city. Look north of the walls for Qudsia Bagh, a garden beside the shifting river."
 ],
 "a1857": [
  19.76,
  "On the eleventh of May, eighteen fifty-seven, rebel soldiers from Meerut reach Delhi. Watch the riders cross the Yamuna on a bridge of boats near Salimgarh. Soldiers in the city join them. At the Red Fort, the rebels ask Bahadur Shah Zafar to lead their uprising."
 ],
 "a1857-25": [
  19.89,
  "Through the summer of eighteen fifty-seven, the rebels hold the walled city. British-led forces occupy the Ridge to the north. Between them lie gardens, roads and buildings. Indian soldiers fight on both sides. Inside Delhi, bombardment and shortages make daily life increasingly difficult."
 ],
 "a1857-5": [
  20.0,
  "The fourteenth of September, eighteen fifty-seven. Shelling has opened gaps in Delhi’s northern defences. Engineers blow open Kashmere Gate. British-led columns enter through the gate and the breaches nearby. Now the fighting moves into the narrow streets, where resistance continues for days."
 ],
 "a1857-75": [
  21.06,
  "Late September, eighteen fifty-seven. British forces take the palace. Many residents are killed or forced out of Delhi. The last Mughal emperor, Bahadur Shah Zafar, takes refuge at Humayun’s Tomb and surrenders. His trial and exile will follow. Watch what happens to the homes around the fort."
 ],
 "a1870": [
  17.98,
  "By eighteen seventy, the British Crown has replaced Company rule. Soldiers occupy the Red Fort. Barracks have replaced palace buildings. Look at the open ground outside the walls. Neighbourhoods were demolished to create it. To the north, railway tracks now cut across the old city."
 ],
 "a1911": [
  18.75,
  "December, nineteen eleven. King George the Fifth announces that the capital will move from Calcutta to Delhi. Look southwest of the walled city, towards Raisina Hill. This is no empty plain. Farmers here and in neighbouring Malcha will lose land to the new capital."
 ],
 "a1921": [
  18.43,
  "In nineteen twenty-one, survey lines are becoming avenues. On Raisina Hill, the government buildings are taking shape. Follow the broad central axis east, towards the future war memorial. Workers and carts now cross ground where, only a few years earlier, villagers tended fields."
 ],
 "a1931": [
  19.69,
  "New Delhi opens in nineteen thirty-one. The Viceroy’s House crowns the hill, with the Secretariat blocks below it. Find the circular Council House and follow the central avenue to India Gate. Beyond these broad roads and gardens, the old city’s lanes are still crowded together."
 ],
 "a1947": [
  19.99,
  "August, nineteen forty-seven. India becomes independent, with Jawaharlal Nehru as Prime Minister. Partition uproots families across the subcontinent. Muslims leave Delhi, while Hindu and Sikh refugees arrive. At Firoz Shah Kotla, the tents represent families seeking temporary shelter among the ruins."
 ],
 "a1962": [
  19.32,
  "Nineteen sixty-two. Under Prime Minister Nehru, Delhi’s first Master Plan addresses the growth of the capital. Look at the spaces between the older settlements. Housing is filling the gaps and spreading across the Yamuna. Inside newer colonies, you can still find the narrow lanes of village centres."
 ],
 "a1978": [
  18.26,
  "In nineteen seventy-eight, during Morarji Desai’s government, major floods strike Delhi. Roads and embankments have narrowed the river’s space. Look beyond the blue channel to the low fields and sandbanks. In a wet monsoon, water can spread across this whole landscape."
 ],
 "a2002": [
  18.51,
  "December, two thousand and two. The first Delhi Metro service opens, linking Shahdara and Tis Hazari. Look north of the old city for the moving train. A river once crossed by boats is now spanned by roads, railway bridges and this new passenger line."
 ],
 "a2020": [
  19.31,
  "It’s twenty twenty. Delhi now stretches across both banks. The Yamuna flows east of the Red Fort, and a road runs where water once separated it from Salimgarh. Select a numbered site to see which walls still stand, and which survive only as fragments among the streets."
 ],
 "r1656": [
  18.15,
  "Sixteen fifty-six. Shah Jahan’s walled city is taking shape. Look west from the palace gate. A straight canal brings water through the market of Chandni Chowk. Compare that carefully planned avenue with the looping arm of the Yamuna around the island fort to the north."
 ],
 "r1803": [
  16.99,
  "By eighteen oh three, the East India Company has taken control of Delhi. Shah Alam the Second still lives inside the Red Fort. Keep your eye on the eastern wall. The main river is moving away, even as a smaller channel continues to separate the forts."
 ],
 "r1857-5": [
  18.46,
  "In May of eighteen fifty-seven, soldiers from Meerut cross the river and rally around Bahadur Shah Zafar. By September, British-led forces break through the northern defences. After the fighting, look for the open ground around the palace and the railway passing beside Salimgarh."
 ],
 "r1911": [
  16.49,
  "It’s nineteen eleven. Look closely between the two forts. A map from the early twentieth century still shows a thin branch of water here. Now follow the main river. It has pulled away from the palace, leaving a broad strip of land along its former bank."
 ],
 "r1962": [
  14.94,
  "By nineteen sixty-two, a road curves along the old riverfront. Follow the traffic north, past the eastern wall of the Red Fort to the railway. The change took decades. The exact moment when each piece of the channel disappeared is uncertain."
 ],
 "r2020": [
  17.49,
  "Twenty twenty. Find the road between Salimgarh and the Red Fort. Now open Layers, and switch on River traces. The brown line follows the old branch beneath the road. To the east, the blue line marks the approximate course of the modern Yamuna."
 ],
 "l1100": [
  16.81,
  "Around eleven hundred, on the ridge west of Lal Kot, rock breaks through the soil. This was probably an open landscape of thorn trees and low scrub. Look for the animals moving through the clearings. Here, grazing makes more sense than ploughing the stony slopes."
 ],
 "l1310": [
  16.75,
  "Thirteen ten. Begin at the reservoir we call Hauz Khas, then look east towards Siri. Imagine carrying water back to a cluster of homes. In places where soil held enough moisture, families could work narrow strips of land beside the paths."
 ],
 "l1345": [
  17.01,
  "Thirteen forty-five. Within the new walls of Jahanpanah, houses and court buildings share the enclosure with open land. Find Satpula, on the southern side. This dam caught water from a local stream and helped make cultivation possible away from the Yamuna."
 ],
 "l1526": [
  17.2,
  "In fifteen twenty-six, the road north from Siri crosses a patchwork of working landscapes. Look for the well in the middle of a farming village. Beyond the crops, regular rows of trees mark an orchard. The walls a little farther on enclose a tomb garden."
 ],
 "l1656": [
  16.79,
  "Sixteen fifty-six. Follow the road from the shrine of Nizamuddin towards Purana Qila. On the river side, water channels divide the gardens of Humayun’s Tomb. Outside the enclosure, imagine wells, farm plots and small settlements along the higher bank."
 ],
 "l1803": [
  16.1,
  "Eighteen oh three. Look at the crowded lanes inside the city, then cross the northern wall. Roads continue through a much more open landscape. There are orchards, cultivated plots and formal gardens, including Qudsia Bagh, close to the river."
 ],
 "l1911": [
  15.02,
  "Nineteen eleven. Find Raisina Hill and neighbouring Malcha. Before New Delhi, villagers lived and worked this ground. The houses and plots here are imagined, but the acquisition of farming land for the new capital is documented."
 ],
 "l1931": [
  16.08,
  "Now it’s nineteen thirty-one. We’re looking at exactly the same hillside. Where the fields were, you can see the Viceroy’s House and the two Secretariat blocks. A broad ceremonial avenue runs east. Use Replay to watch the transformation again."
 ],
 "l2020": [
  16.27,
  "By twenty twenty, the gaps between the old capitals have closed. Find Siri, Jahanpanah and the two circuits of stone around Mehrauli. Neighbourhoods and roads now surround the fragments. Older village lanes still survive within the modern city."
 ],
 "a1656": [
  20.02,
  "It’s sixteen fifty-six. We’re in Shah Jahan’s Delhi. From the Red Fort, follow the canal west, through the bazaar of Chandni Chowk. Behind the shops, narrow lanes lead to courtyard houses and gardens. Now look south. Rising above the rooftops is the great Jama Masjid."
 ]
};
