package dev.maxence.coworkiaapi.entity;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;

@Entity
public class Zone {
 
	public Zone(Long id, String name,String thumbnailURL, String description, Double prix, Boolean prixParHeure, String state, String site, Double capacity, Float surface, String[] equipments) {
		this.id = id;
		this.name = name;
		this.site = site;
		this.description = description;
		this.prix = prix;
		this.prixParHeure = prixParHeure;
		this.state = state;
		this.thumbnailURL = thumbnailURL;
		this.capacity = capacity;
		this.surface = surface;
		this.equipment = equipments;
	}

	public Zone() {
	}
 
 
	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;
	private String name;
	private String description;
	private Double prix;
	private Boolean prixParHeure;
	private String state;
	private String site;
	private String thumbnailURL;
	private Double capacity;
	private Float surface;
	private String[] equipment;
	
 
	public Long getId() {
		return id;
	}

	public void setId(Long id) {
		this.id = id;
	}

	public String getName() {
		return name;
	}

	public void setName(String name) {
		this.name = name;
	}

	public String getDescription() {
		return description;
	}

	public void setDescription(String description) {
		this.description = description;
	}

	public Double getPrix() {
		return prix;
	}

	public void setPrix(Double prix) {
		this.prix = prix;
	}

	public Boolean getPrixParHeure() {
		return prixParHeure;
	}

	public void setPrixParHeure(Boolean prixParHeure) {
		this.prixParHeure = prixParHeure;
	}

	public String getState() {
		return state;
	}

	public void setState(String state) {
		this.state = state;
	}

	public String getThumbnailURL() {
		return thumbnailURL;
	}

	public void setThumbnailURL(String thumbnailURL) {
		this.thumbnailURL = thumbnailURL;
	}

	public Double getCapacity() {
		return capacity;
	}

	public void setCapacity(Double capacity) {
		this.capacity = capacity;
	}

	public Float getSurface() {
		return surface;
	}

	public void setSurface(Float surface) {
		this.surface = surface;
	}

	public String getSite() {
		return site;
	}

	public void setSite(String site) {
		this.site = site;
	}

	public String[] getEquipment() {
		return equipment;
	}

	public void setEquipment(String[] equipment) {
		this.equipment = equipment;
	}

}
