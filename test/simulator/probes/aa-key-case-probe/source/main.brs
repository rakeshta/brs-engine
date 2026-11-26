' AA Key Case Probe.
'
' Question: which ways of creating an associative array key keep the case written in the source,
' and which store it lower case? The reference says bare literal keys ({ NewKey: 1 }) and dot-sets
' (aa.NewKey = 1) create lower-case keys, while quoted literal keys, aa["NewKey"] and AddReplace
' keep the case. Node field names created from those keys are covered too.
'
' Trace format: PROBE|<seq>|<case>|<keys as Keys() lists them>|<FormatJson>

sub Main()
    print "PROBE|000|boot|start|"
    di = CreateObject("roDeviceInfo")
    print "PROBE|000|boot|device model=" + di.GetModelDisplayName() + " os=" + di.GetOSVersion().major + "." + di.GetOSVersion().minor + "|"

    m.seq = 0
    show("L1 literal bare", { NewKey: 1 })
    show("L2 literal quoted", { "NewKey": 1 })
    show("L3 literal mixed", { BareKey: 1, "QuotedKey": 2 })
    show("L4 literal nested", { OuterKey: { InnerKey: 1 } })
    arr = [{ ArrayKey: 1 }]
    show("L5 literal in array", arr[0])
    show("L6 literal from function", makeLiteral())

    aa = {}
    aa.NewKey = 1
    show("D1 dot-set", aa)
    aa = { "NewKey": 1 }
    aa.NEWKEY = 2
    show("D2 dot-set over quoted key", aa)
    aa = {}
    aa.Inner = {}
    aa.Inner.DeepKey = 1
    show("D3 dot-set nested", aa)
    aa = {}
    aa.SetModeCaseSensitive()
    aa.NewKey = 1
    show("D4 dot-set case-sensitive mode", aa)

    aa = {}
    aa["NewKey"] = 1
    show("I1 index-set", aa)
    aa = { "NewKey": 1 }
    aa["NEWKEY"] = 2
    show("I2 index-set over quoted key", aa)
    aa = { NewKey: 1 }
    aa["NewKey"] = 2
    show("I3 index-set over bare key", aa)
    aa = {}
    aa.AddReplace("NewKey", 1)
    show("I4 AddReplace", aa)
    aa = {}
    aa.Append({ BareKey: 1 })
    show("I5 Append bare literal", aa)
    show("I6 ParseJson", ParseJson("{""JsonKey"":1}"))
    ' Insertion order is Zeta,alpha,Beta; a case-sensitive sort gives Beta,Zeta,alpha and a
    ' case-insensitive one alpha,Beta,Zeta.
    show("K1 key order of mixed-case keys", { "Zeta": 1, "alpha": 2, "Beta": 3 })

    m.MemberKey = 1
    print "PROBE|" + nextSeq() + "|M1 m dot-set|hasLower=" + hasExact(m, "memberkey").toStr() + " hasMixed=" + hasExact(m, "MemberKey").toStr() + "|"

    aa = { NewKey: 1 }
    keys = ""
    for each k in aa
        keys = keys + k
    end for
    print "PROBE|" + nextSeq() + "|F1 for each over bare literal|" + keys + "|"

    screen = CreateObject("roSGScreen")
    port = CreateObject("roMessagePort")
    screen.setMessagePort(port)
    screen.CreateScene("Scene")
    screen.show()

    node = CreateObject("roSGNode", "ContentNode")
    node.addFields({ BareField: 1, "QuotedField": 2 })
    node.addField("AddedField", "string", false)
    node.update({ UpdateField: 3 }, true)
    names = []
    for each name in node.getFields()
        if name = "barefield" or name = "quotedfield" or name = "addedfield" or name = "updatefield" then names.push(name)
        if name = "BareField" or name = "QuotedField" or name = "AddedField" or name = "UpdateField" then names.push(name)
    end for
    names.sort()
    print "PROBE|" + nextSeq() + "|N1 node field names|" + names.join(",") + "|"

    node.addField("data", "assocarray", false)
    node.data = { BareKey: 1, "QuotedKey": 2 }
    show("N2 assocarray field value", node.data)

    print "PROBE|999|done|"
    screen.close()
end sub

function makeLiteral() as Object
    return { ReturnedKey: 1 }
end function

function nextSeq() as String
    m.seq = m.seq + 1
    return Right("00" + m.seq.toStr(), 3)
end function

function hasExact(aa as Object, key as String) as Boolean
    for each k in aa.Keys()
        if k = key then return true
    end for
    return false
end function

sub show(label as String, aa as Object)
    print "PROBE|" + nextSeq() + "|" + label + "|" + aa.Keys().join(",") + "|" + FormatJson(aa)
end sub
