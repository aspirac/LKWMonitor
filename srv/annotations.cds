using DDRMService from './ddrmcap-service';

annotate DDRMService.Process with @title: 'LKW Vorgang';
annotate DDRMService.ProcessSAPDocumentOut with @title: 'Zugeordnete Belege - Ausgang';
annotate DDRMService.ProcessSAPDocumentIn with @title: 'Zugeordnete Belege - Eingang';


annotate DDRMService.ProcessType with {
    ID          @title: '{@i18n>processTypeId}';
    description @title: '{@i18n>ProcessTypeDescription}'
                @Core.Immutable;


}


annotate DDRMService.ProcessType with @(Common.Text: {
    $value                : 'description',
    ![@UI.TextArrangement]: #TextLast
});

annotate DDRMService.ProcessType with {
    description
    @readonly;
}

annotate DDRMService.ProcessPlant with {
    PlantName
    @readonly;
}

annotate DDRMService.ProcessStatus with {

    ID          @title: '{@i18n>id}';
    description @title: '{@i18n>ProcessStatusDescription}'
                @Core.Immutable;

}


annotate DDRMService.SAPDocument with {
    DocNumberID                @title: '{@i18n>docNumberID}';
    DocNumber                  @title: '{@i18n>docNumber}'                  @readonly;
    DocType                    @title: '{@i18n>sapDocumentType}'            @readonly;
    Plant                      @title: '{@i18n>Plant}'                      @readonly;
    //   DocTypeDesc @title: '{@i18n>sapDocumentTypeDescription}' @readonly;
    DocumentKindCode           @title: '{@i18n>DocumentKindCode}'           @readonly;
    DocumentKindDescription    @title: '{@i18n>DocumentKindDescription}'    @readonly;
    DocumentKindDescriptionDE  @title: '{@i18n>DocumentKindDescriptionDE}'  @readonly;
    //  description @title: '{@i18n>description}' @readonly;
    CustomerNumber             @title: '{@i18n>sapDocumentClientNumber}'    @readonly;
    LoadingDateTime            @title: '{@i18n>LoadingDate}'                @readonly;
    Address                    @title: '{@i18n>Address}'                    @readonly;
    CustomerName               @title: '{@i18n>sapDocumentClientName}'      @readonly;
    hierarchyLevel             @title: '{@i18n>sapDocumentHierarchyLevel}'  @readonly;
    parentNodeID               @title: '{@i18n>sapDocumentParentNodeID}'    @readonly;
    drillState                 @title: '{@i18n>sapDocumentDrillState}'      @readonly;
    Sequence                   @title: '{@i18n>sapDocumentSequence}'        @readonly;
    TopSalesOrder              @title: '{@i18n>sapDocumentTopSalesOrder}'   @readonly;
    SortingKey1                @title: '{@i18n>sapDocumentSortingKey1}'     @readonly;


}


annotate DDRMService.Process with {

    processTypeID       @title: '{@i18n>processTypeId}';
    processStatusID     @title: '{@i18n>processStatusId}';
    processPlantID      @title: '{@i18n>Plant}';
    LKW_Kennzeichen     @title: '{@i18n>LKWKennzeichen}';
    Trailer_Kennzeichen @title: '{@i18n>TrailerKennzeichen}';
    Fahrername          @title: '{@i18n>Fahrername}';
    Frachtfuehrername   @title: '{@i18n>Frachtfuehrername}';
    Containernummer_1   @title: '{@i18n>Containernummer_1}';
    Siegelnummer        @title: '{@i18n>Siegelnummer}';
    Bemerkung_1         @title: '{@i18n>Bemerkung_1}'  @UI.multiLineText: true;
    Bemerkung_2         @title: '{@i18n>Bemerkung_2}'  @UI.multiLineText: true;
    WaageNummer         @title: '{@i18n>WaageNummer}';
    WaageScheinNr       @title: '{@i18n>WaageScheinNr}';
    WaageScheinDate     @title: '{@i18n>WaageScheinDate}';
    //  WaageScheinTime @title: '{@i18n>WaageScheinTime}';
    WaageScheinBruto    @title: '{@i18n>WaageScheinBruto}';
    WaageScheinNetto    @title: '{@i18n>WaageScheinNetto}';
    WaageScheinTara     @title: '{@i18n>WaageScheinTara}';

    WaageNummer2        @title: '{@i18n>WaageNummer2}';
    WaageScheinNr2      @title: '{@i18n>WaageScheinNr2}';
    WaageScheinDate2    @title: '{@i18n>WaageScheinDate2}';
    //  WaageScheinTime @title: '{@i18n>WaageScheinTime}';
    WaageScheinBruto2   @title: '{@i18n>WaageScheinBruto2}';
    WaageScheinNetto2   @title: '{@i18n>WaageScheinNetto2}';
    WaageScheinTara2    @title: '{@i18n>WaageScheinTara2}';
    FSEDate             @title: '{@i18n>FSEDate}';
    FSEAlternativeMenge @title: '{@i18n>FSEAlternativeMenge}';
    FSETrockenGehalt    @title: '{@i18n>FSETrockenGehalt}';
    FSEAGewicht         @title: '{@i18n>FSEAGewicht}';


}

annotate DDRMService.ProcessAttachments with {

    Title    @title: '{@i18n>attachmentTitle}';
    fileName @title: '{@i18n>attachmentFileName}';
    fileType @title: '{@i18n>attachmentFileType}';
    content  @title: '{@i18n>attachmentContent}';
}

annotate DDRMService.Process with {
    @UI.MultiLineText
    Bemerkung_1
};

annotate DDRMService.Process with {
    @UI.MultiLineText
    Bemerkung_2
};

annotate DDRMService.Process with {
    @odata.draft.bypass
    processTypeID

};

annotate DDRMService.Process with {
    @odata.draft.bypass
    LKW_Kennzeichen

};

annotate DDRMService.ProcessAttachments with {
    //   fileName @readonly;
//   fileType @readonly;
}


annotate DDRMService.Process with @(Common.SideEffects: {
    SourceEntities  : [Process],
    SourceProperties: [processStatusID_ID],
    TargetEntities  : [ProcessStatus],
//  TargetProperties : [
//      'processStatusID.description'
//  ]
});

annotate DDRMService.ProcessSAPDocumentIn with @(Common.SideEffects: {
    SourceEntities: [$self],
    TargetEntities: [$self],
});

annotate DDRMService.ProcessSAPDocumentOut with @(Common.SideEffects: {
    SourceEntities: [$self],
    TargetEntities: [$self],
});

annotate DDRMService.ProcessPlant {
    ID                  @title: '{@i18n>Plant}';
    PlantName           @title: '{@i18n>PlantName}';
    PlantName_ID        @title: '{@i18n>Plant}';
    SalesOrganization   @title: '{@i18n>SalesOrganization}';
    DistributionChannel @title: '{@i18n>DistributionChannel}';
    Division            @title: '{@i18n>Division}';
}
