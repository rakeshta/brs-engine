sub Main()
    screen = CreateObject("roSGScreen")
    port = CreateObject("roMessagePort")
    screen.SetMessagePort(port)
    scene = screen.CreateScene("Scene")
    screen.Show()
    scene.addFields({ anims: {} })
    scene.addField("label", "string", false)
    scene.backgroundColor = "0x112233FF"
    print "fields: "; scene.hasField("anims"); " "; scene.hasField("label")
    print "background set: "; scene.backgroundColor = &h112233FF
end sub
