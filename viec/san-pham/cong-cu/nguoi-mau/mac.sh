#!/bin/bash
cd "$(dirname "$0")"; 
K="Keep the same person, same face, same hair, same body, same pose, same arms and hands, same camera framing, same plain light grey background and lighting. Real camera photo."
v(){ [ -s mac-$1.png ] || timeout 2400 ./ve.sh mac-$1.png 512 1024 7 "$3 $K" $2.png > mac-$1.log 2>&1; }
A="Change the jeans to olive-brown khaki chino trousers with cuffed ankles. Change the shoes to teal green suede brogue shoes with brown soles. Add a washed dark grey cotton baseball cap on the head, thin gold round sunglasses with dark green lenses, a white smartwatch on the left wrist, and a navy blue backpack worn on the back with both navy shoulder straps visible over the front of the white t-shirt."
J="The person now wears an open burnt-orange nylon bomber jacket with long sleeves, ribbed collar, cuffs and hem, over the white t-shirt, and holds a plain brown canvas tote bag by its handles in one hand."
v nam-a nam1 "$A"; v nu-a nu1 "$A"; v nam-b nam1 "$J"
v nu-d nu1 "Change the outfit to a red floral V-neck midi dress with short sleeves, a tan belt with square buckle and a flared skirt below the knees, with bare calves and the same white sneakers."
v nu-b nu1 "$J Change the jeans to dusty pink loose trousers with gathered elastic ankle cuffs."
touch mac.xong
